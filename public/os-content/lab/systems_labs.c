#define _POSIX_C_SOURCE 200809L
#include <stdio.h>
#include <stdlib.h>
#include <stddef.h>
#include <stdint.h>
#include <string.h>
#include <unistd.h>
#include <sys/types.h>
#include <sys/wait.h>
#include <fcntl.h>
#include <errno.h>
#include <pthread.h>
#include <stdatomic.h>
#include <sys/mman.h>

static void fail(const char *m){perror(m);exit(1);}
static void check(int code,const char*m){if(code){fprintf(stderr,"%s: %s\n",m,strerror(code));exit(1);}}
struct record { char kind; int id; double seconds; };
static void layout(void){
 struct record r={.kind='A',.id=42,.seconds=1.5};
 printf("sizeof=%zu offsets=%zu,%zu,%zu values=%c,%d,%.1f\n",sizeof r,offsetof(struct record,kind),offsetof(struct record,id),offsetof(struct record,seconds),r.kind,r.id,r.seconds);
 puts("Offsets depend on compiler and ABI; never assume this layout in a wire format.");
}
static void proc(void){
 pid_t p=fork();if(p<0)fail("fork");
 if(!p){_exit(7);}
 int status;if(waitpid(p,&status,0)<0)fail("waitpid");
 if(WIFEXITED(status))printf("parent reaped child: exit=%d\n",WEXITSTATUS(status));
}
static void descriptors(void){
 char path[]="/tmp/ps-os-XXXXXX";int fd=mkstemp(path);if(fd<0)fail("mkstemp");
 if(write(fd,"ABC",3)!=3)fail("write");
 int peer=dup(fd);
 if(peer<0)fail("dup");
 if(lseek(peer,0,SEEK_SET)<0)fail("lseek");
 char c=0;if(read(fd,&c,1)!=1)fail("read");printf("shared open-file offset: read %c; offset=%lld\n",c,(long long)lseek(peer,0,SEEK_CUR));
 close(peer);close(fd);unlink(path);
 int pipes[2];if(pipe(pipes)<0)fail("pipe");
 errno=0;off_t result=lseek(pipes[0],0,SEEK_SET);
 printf("pipe seek rejected with ESPIPE: %s\n",(result==-1&&errno==ESPIPE)?"yes":"no");
 close(pipes[0]);close(pipes[1]);
}
static _Atomic int counter;
static pthread_barrier_t rendezvous;
static void *lost_update(void *p){
 (void)p;int observed=atomic_load_explicit(&counter,memory_order_relaxed);
 int rc=pthread_barrier_wait(&rendezvous); if(rc!=PTHREAD_BARRIER_SERIAL_THREAD) check(rc,"barrier");
 atomic_store_explicit(&counter,observed+1,memory_order_relaxed);
 return NULL;
}
static void *increment(void *p){(void)p;atomic_fetch_add_explicit(&counter,1,memory_order_relaxed);return NULL;}
static void run_two(void*(*fn)(void*)){
 pthread_t a,b;check(pthread_create(&a,NULL,fn,NULL),"pthread_create");check(pthread_create(&b,NULL,fn,NULL),"pthread_create");
 check(pthread_join(a,NULL),"pthread_join");check(pthread_join(b,NULL),"pthread_join");
}
static void concurrency(void){
 check(pthread_barrier_init(&rendezvous,NULL,2),"barrier init");atomic_store(&counter,0);run_two(lost_update);
 printf("two load/store increments: %d (logical lost update; no C data race)\n",atomic_load(&counter));
 check(pthread_barrier_destroy(&rendezvous),"barrier destroy");
 atomic_store(&counter,0);run_two(increment);printf("two atomic fetch_add increments: %d\n",atomic_load(&counter));
}
static void pipe_demo(void){
 int p[2];if(pipe(p)<0)fail("pipe");
 pid_t child=fork();if(child<0)fail("fork");
 if(child==0){close(p[0]);ssize_t n=write(p[1],"OK",2);close(p[1]);_exit(n==2?0:1);}
 close(p[1]);char b[8]={0};ssize_t n=read(p[0],b,sizeof b);if(n<0)fail("read");
 printf("parent received %zd bytes: %s\n",n,b);n=read(p[0],b,sizeof b);printf("after writer closes: read returned %zd (EOF)\n",n);close(p[0]);if(waitpid(child,NULL,0)<0)fail("waitpid");
}
int main(int argc,char**argv){
 if(argc!=2){fprintf(stderr,"usage: %s layout|process|descriptor|threads|pipe\n",argv[0]);return 2;}
 if(!strcmp(argv[1],"layout"))layout();else if(!strcmp(argv[1],"process"))proc();
 else if(!strcmp(argv[1],"descriptor"))descriptors();else if(!strcmp(argv[1],"threads"))concurrency();
 else if(!strcmp(argv[1],"pipe"))pipe_demo();
 else return 2;
 return 0;
}
