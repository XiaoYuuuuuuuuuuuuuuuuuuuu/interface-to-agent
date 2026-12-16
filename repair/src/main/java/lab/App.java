package lab;

import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.*;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.apache.ibatis.annotations.*;
import jakarta.servlet.http.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.*;
import static org.springframework.http.HttpStatus.*;

@SpringBootApplication
public class App {
    public static void main(String[] args) { SpringApplication.run(App.class,args); }
}

record Ticket(long id,long owner,String device,String state) {}
record Input(@NotNull @Pattern(regexp="E[0-9]{2}") String device) {}
record Login(String name,String password) {}

@Mapper
interface Store {
    @Select("select id from users where name=#{name} and passcode=#{password}")
    Long login(Login login);
    @Insert("insert into ticket(owner,device,state,request_id) values(#{who},#{device},'OPEN',#{key})")
    void add(long who,String device,String key);
    @Select("select id,owner,device,state from ticket where owner=#{who} and request_id=#{key}")
    Ticket byKey(long who,String key);
    @Select("select id,owner,device,state from ticket where id=#{id} and owner=#{who}")
    Ticket find(long who,long id);
    @Select("<script>select id,owner,device,state from ticket where owner=#{who} "+
        "<if test='device != null'>and device=#{device}</if> order by id desc limit 10 offset #{offset}</script>")
    List<Ticket> list(long who,String device,long offset);
    @Update("update ticket set state='CLOSED' where owner=#{who} and id=#{id} and state in ('OPEN','IN_PROGRESS')")
    int finish(long who,long id);
    @Insert("insert into history(ticket_id,state) values(#{id},'CLOSED')")
    void log(long id);
    @Select("select count(*) from history where ticket_id=#{id}")
    int events(long id);
}

@Service
class TicketService {
    final Store store; Store repo(){return store;}
    TicketService(Store store){this.store=store;}
    Ticket get(long who,long id){
        Ticket t=store.find(who,id);
        if(t==null) throw new ResponseStatusException(NOT_FOUND);
        return t;
    }
    Ticket create(long who,String device,String key){
        try {store.add(who,device,key);}
        catch (org.springframework.dao.DuplicateKeyException dup){
            Ticket old=store.byKey(who,key);
            if(old==null || !device.equals(old.device())) throw new ResponseStatusException(CONFLICT);
            return old;
        }
        return store.byKey(who,key);
    }
    @Transactional
    public void close(long who,long id){
        get(who,id);
        if(store.finish(who,id)!=1) throw new ResponseStatusException(CONFLICT);
        store.log(id);
    }
    // Test-only demonstration of proxy boundaries. No web mapping.
    @Transactional
    public void fail(long who,long id){
        store.finish(who,id);
        throw new IllegalStateException("history unavailable");
    }
    public void bypass(long who,long id){ fail(who,id); }
}

@RestController
class Api {
    final TicketService tickets;
    final StringRedisTemplate cache;
    Api(TicketService tickets,StringRedisTemplate cache){this.tickets=tickets;this.cache=cache;}
    long user(HttpSession session){
        if(session.getAttribute("who") instanceof Long who) return who;
        throw new ResponseStatusException(UNAUTHORIZED);
    }
    @PostMapping("/login")
    void login(@RequestBody Login login,HttpServletRequest request){
        Long id=tickets.repo().login(login);
        if(id==null) throw new ResponseStatusException(UNAUTHORIZED);
        if(request.getSession(false)!=null) request.getSession().invalidate();
        request.getSession().setAttribute("who",id);
    }
    @PostMapping("/tickets") @ResponseStatus(CREATED)
    Ticket create(HttpSession s,@Valid @RequestBody Input input,
        @RequestHeader(value="Idempotency-Key",required=false) String key){
        if(key!=null && !key.matches("[a-zA-Z0-9_-]{1,64}")) throw new ResponseStatusException(BAD_REQUEST);
        return tickets.create(user(s),input.device(),key==null?UUID.randomUUID().toString():key);
    }
    @GetMapping("/tickets/{id}")
    Ticket detail(HttpSession s,@PathVariable long id){return tickets.get(user(s),id);}
    @GetMapping("/tickets")
    List<Ticket> list(HttpSession s,@RequestParam(required=false) String device,
                      @RequestParam(defaultValue="1") int page){
        if(page<1) throw new ResponseStatusException(BAD_REQUEST);
        return tickets.repo().list(user(s),device,(page-1L)*10);
    }
    @PostMapping("/tickets/{id}/close")
    void close(HttpSession s,@PathVariable long id){tickets.close(user(s),id);}
    @GetMapping("/manual/{device}")
    Map<String,String> manual(@PathVariable String device){
        String key="lab:manual:v1:"+device;
        String source=Map.of("E01","检查滤网","E02","复位传感器","E03","检查风道").get(device);
        if(source==null) throw new ResponseStatusException(NOT_FOUND);
        try {
            String hit=cache.opsForValue().get(key);
            if(hit!=null) return Map.of("text",hit,"via","cache");
            cache.opsForValue().set(key,source,Duration.ofMinutes(5));
        } catch(org.springframework.dao.DataAccessException unavailable){
            return Map.of("text",source,"via","fallback");
        }
        return Map.of("text",source,"via","source");
    }
    @GetMapping("/health") String health(){return "ok";}
    // stage2
    final org.springframework.web.client.RestClient ai=client();
    static org.springframework.web.client.RestClient client(){
        var f=new org.springframework.http.client.SimpleClientHttpRequestFactory();
        f.setConnectTimeout(1000); f.setReadTimeout(2500);
        return org.springframework.web.client.RestClient.builder().requestFactory(f)
             .baseUrl(System.getenv().getOrDefault("AI_URL","http://127.0.0.1:18321")).build();
    }
    record Question(@NotBlank @Size(max=500) String q,String device){}
    @PostMapping("/ask")
    Map ask(HttpSession s,@Valid @RequestBody Question q){
        user(s);
        return ai.post().uri("/answer").body(q).retrieve().body(Map.class);
    }
    @ExceptionHandler(org.springframework.web.client.RestClientException.class)
    ResponseEntity<?> downstream(Exception ex){
        return ResponseEntity.status(ex.getCause() instanceof java.net.SocketTimeoutException?504:502)
            .body(Map.of("error","问答服务暂不可用"));
    }
    // stage3
    record Plan(String tool,Long ticketId,String device){}
    @PostMapping("/agent")
    Map agent(HttpSession s,@Valid @RequestBody Question q){
        long who=user(s);
        long start=System.nanoTime();
        String trace=UUID.randomUUID().toString(), tool="none",reason="ok";
        try{
            var state=new HashMap<String,Object>();
            state.put("q",q.q());
            for(String k:List.of("device","ticketId"))
                if(s.getAttribute(k)!=null) state.put(k,s.getAttribute(k));
            Plan p=ai.post().uri("/plan").body(state).retrieve().body(Plan.class);
            tool=p.tool();
            if("clarify".equals(tool)) return Map.of("answer","请提供唯一的设备型号或本人工单号");
            var next=new HashMap<String,Object>();
            if("getTicketStatus".equals(tool) && p.ticketId()!=null && p.ticketId()>0){
                Ticket t=tickets.get(who,p.ticketId());
                next.put("state",t.state());
                s.setAttribute("ticketId",t.id());
            } else if("manual".equals(tool) && p.device()!=null && p.device().matches("E[0-9]{2}")){
                s.setAttribute("device",p.device());
                next.put("q",q.q());next.put("device",p.device());
            } else throw new ResponseStatusException(BAD_GATEWAY);
            Map answer=ai.post().uri("/finish").body(next).retrieve().body(Map.class);
            if(answer==null || answer.containsKey("tool")) throw new ResponseStatusException(BAD_GATEWAY);
            return answer;
        }catch(RuntimeException ex){reason=ex instanceof ResponseStatusException r?r.getStatusCode().toString():ex.getClass().getSimpleName();throw ex;}
        finally{System.out.printf("trace=%s ms=%d tool=%s result=%s%n",trace,(System.nanoTime()-start)/1000000,tool,reason);}
    }
    // end
}

@RestControllerAdvice
class Errors {
    @ExceptionHandler(ResponseStatusException.class)
    ResponseEntity<?> response(ResponseStatusException e){
        return ResponseEntity.status(e.getStatusCode()).body(Map.of("error",e.getStatusCode().value()));
    }
}

