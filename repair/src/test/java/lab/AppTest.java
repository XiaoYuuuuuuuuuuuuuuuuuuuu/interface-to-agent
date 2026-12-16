package lab;
import static org.junit.jupiter.api.Assertions.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.server.ResponseStatusException;
import java.util.*;
import java.util.concurrent.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties={"spring.datasource.url=jdbc:h2:mem:verify;MODE=MySQL;DATABASE_TO_LOWER=TRUE","spring.datasource.username=sa","spring.datasource.password="})
@AutoConfigureMockMvc
class AppTest {
    @Autowired MockMvc web;
    @Autowired TicketService service;
    MockHttpSession login(String name) throws Exception {
        var req=post("/login").contentType("application/json").content("{\"name\":\""+name+"\",\"password\":\"demo"+name+"\"}");
        return (MockHttpSession)web.perform(req).andExpect(status().isOk()).andReturn().getRequest().getSession();
    }
    @Test void api() throws Exception {
        var a=login("A");var b=login("B");
        web.perform(get("/tickets")).andExpect(status().isUnauthorized());
        web.perform(post("/tickets").session(a).contentType("application/json").content("{}")).andExpect(status().isBadRequest());
        for(int i=0;i<2;i++) web.perform(post("/tickets").session(a).header("Idempotency-Key","abc").contentType("application/json").content("{\"device\":\"E99\",\"owner\":2}")).andExpect(status().isCreated());
        long id=service.repo().byKey(1,"abc").id();
        web.perform(get("/tickets?device=E99").session(a)).andExpect(jsonPath("$.length()").value(1));
        web.perform(get("/tickets?device=E99").session(b)).andExpect(content().json("[]"));
        web.perform(get("/tickets/"+id).session(b)).andExpect(status().isNotFound());
        var path="/tickets/"+id+"/close";
        web.perform(post(path).session(b)).andExpect(status().isNotFound());
        web.perform(post(path).session(a)).andExpect(status().isOk());
        web.perform(post(path).session(a)).andExpect(status().isConflict());
    }
    @Test void proxy(){
        long id=service.create(1,"E01","fail").id();
        assertThrows(IllegalStateException.class,()->service.fail(1,id));
        assertEquals("OPEN",service.get(1,id).state());
        assertThrows(IllegalStateException.class,()->service.bypass(1,id));
        assertEquals("CLOSED",service.get(1,id).state());
    }
    // stage4
    @Test void race() throws Exception {
        var pool=new ThreadPoolExecutor(16,16,0,TimeUnit.SECONDS,new ArrayBlockingQueue<>(16));
        try{
            for(int round=0;round<4;round++){
                var gate=new CyclicBarrier(16);
                long id=service.create(1,"E01","race"+round).id();
                List<Future<Integer>> jobs=new ArrayList<>();
                for(int i=0;i<16;i++)jobs.add(pool.submit(()->{
                    gate.await(5,TimeUnit.SECONDS);
                    try{service.close(1,id);return 1;}
                    catch(ResponseStatusException e){assertEquals(409,e.getStatusCode().value());return 0;}
                }));
                int changes=0;
                for(var j:jobs) changes+=j.get(10,TimeUnit.SECONDS);
                assertEquals(1,changes);
                assertEquals(1,service.repo().events(id));
            }
        }finally{pool.shutdownNow();}
    }
    // end
}

