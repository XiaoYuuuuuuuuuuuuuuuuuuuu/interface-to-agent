import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
class Race {
 static volatile boolean closed;
 static int run(boolean safe) throws Exception {
    closed=false;
    var gate=new CyclicBarrier(2);
    var n=new AtomicInteger();
    var pool=Executors.newFixedThreadPool(2);
    Callable<Void> job=()->{
        boolean stale=closed;
        gate.await();
        if(safe){
            synchronized(n){if(!closed){closed=true;n.incrementAndGet();}}
        }else if(!stale){closed=true;n.incrementAndGet();}
        return null;
    };
    try{var a=pool.submit(job);var b=pool.submit(job);a.get();b.get();}
    finally{pool.shutdownNow();}
    return n.get();
 }
 public static void main(String[] args) throws Exception{
    System.out.println("broken="+run(false)+", locked="+run(true));
 }
}
