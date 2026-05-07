class AsyncQueue {
  constructor({ concurrency = 1 } = {}) {
    this.concurrency = concurrency;
    this.running = 0;
    this.queue = [];
  }

  add(task) {
    return new Promise((resolve, reject) => {
      this.queue.push({ task, resolve, reject });
      this.next();
    });
  }

  next() {
    if (this.running >= this.concurrency || this.queue.length === 0) {
      return;
    }
    const job = this.queue.shift();
    this.running += 1;
    Promise.resolve()
      .then(() => job.task())
      .then((result) => job.resolve(result))
      .catch((error) => job.reject(error))
      .finally(() => {
        this.running -= 1;
        this.next();
      });
  }
}

module.exports = { AsyncQueue };
