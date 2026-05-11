const net = require('net');

class CacheClient {
  constructor(port = 8080, host = '127.0.0.1') {
    this.port = port;
    this.host = host;
  }

  sendCommand(command) {
    return new Promise((resolve, reject) => {
      const client = new net.Socket();
      client.connect(this.port, this.host, () => {
        client.write(command + '\n');
      });

      client.on('data', (data) => {
        try {
          const response = JSON.parse(data.toString());
          resolve(response);
        } catch (error) {
          resolve({ status: 'error', message: 'Invalid JSON from cache engine', raw: data.toString() });
        }
        client.destroy(); // kill client after server's response
      });

      client.on('error', (err) => {
        console.error('Cache Client Error:', err.message);
        resolve({ status: 'error', message: err.message });
      });
    });
  }

  async get(key) {
    return this.sendCommand(`GET ${key}`);
  }

  async set(key, value, ttl = 0) {
    // Basic sanitization (no spaces allowed in value for our simple parser)
    const safeValue = value.replace(/\s+/g, '_');
    return this.sendCommand(`SET ${key} ${safeValue} ${ttl}`);
  }

  async del(key) {
    return this.sendCommand(`DEL ${key}`);
  }

  async state() {
    return this.sendCommand(`STATE`);
  }

  async config(capacity, strategy) {
    await this.sendCommand(`CONFIG CAPACITY ${capacity}`);
    await this.sendCommand(`CONFIG STRATEGY ${strategy}`);
    return { status: 'ok' };
  }
}

module.exports = new CacheClient();
