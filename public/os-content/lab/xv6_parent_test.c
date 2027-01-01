/* Original xv6-RISC-V user test. Requires the course getppid() syscall.
 * Build inside the pinned xv6 tree after adding the user program to its Makefile.
 * Not a Linux host C program. */
#include "kernel/types.h"
#include "user/user.h"

int main(void) {
  int expected = getpid();
  int child = fork();
  if (child < 0) {
    fprintf(2, "FAIL: fork\n");
    exit(1);
  }
  if (child == 0) {
    int actual = getppid();
    if (actual != expected) {
      fprintf(2, "FAIL: expected %d, got %d\n", expected, actual);
      exit(1);
    }
    exit(0);
  }
  int status = -1;
  int reaped = wait(&status);
  if (reaped != child || status != 0) {
    fprintf(2, "FAIL: child status\n");
    exit(1);
  }
  printf("PASS: parent identity while parent is alive\n");
  exit(0);
}
