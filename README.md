# Dynamic Cache Simulator

![Dynamic Cache Simulator](https://img.shields.io/badge/Status-Active-success)
![Tech Stack](https://img.shields.io/badge/C++-Node.js-React-blue)

A full-stack, high-performance in-memory Cache Simulator designed to visually demonstrate how modern cache-aside architectures and eviction algorithms (LRU, LFU, FIFO) operate under the hood.

## 🚀 Features

*   **Custom C++ Cache Engine:** A thread-safe, high-performance caching layer built entirely from scratch in C++. It communicates with the Node.js backend over raw TCP sockets.
*   **Live Algorithmic Visualizations:** Watch exactly how different algorithms manage memory constraints. The UI dynamically swaps between a Doubly Linked List, a Queue, and a Frequency Ranker based on your chosen algorithm.
*   **Real-time Animations:** Powered by React and Framer Motion, watch blocks of memory physically shift, swap, and get evicted (flashing red) as the cache hit/miss logic evaluates.
*   **Traffic & Database Simulation:** Don't just look at a static graph. Trigger "Burst Traffic" to simulate thousands of requests, and toggle "Artificial Database Lag" to instantly feel the performance gap between a slow Disk I/O (MongoDB) and the lightning-fast C++ RAM cache.
*   **Dynamic Reconfiguration:** Change the Cache Capacity (2-100 keys), the Eviction Strategy, and the TTL (Time-To-Live) on the fly without ever restarting the C++ server.

## 🛠️ Architecture

1.  **Cache Engine (C++):** Stores raw key-value pairs in RAM. Maintains custom internal Doubly Linked Lists and Priority Queues to enforce LRU, LFU, FIFO, and strict TTL expirations.
2.  **Middleware Server (Node.js/Express):** Acts as the bridge between the frontend and the backend. It intercepts requests, checks the C++ Cache via TCP, and falls back to MongoDB if a Cache Miss occurs.
3.  **Visualizer Dashboard (React/Tailwind):** A premium, dark-mode dashboard featuring Recharts for latency comparisons, live scrolling logs, and interactive controls to manipulate the simulation state.

## ⚙️ Supported Algorithms
*   **LRU (Least Recently Used):** Visualized as a Doubly Linked List. Watch items jump to the `[HEAD]` on a cache hit.
*   **LFU (Least Frequently Used):** Visualized as a Ranked List. Items earn `[Freq: X]` badges and climb the ranks as they become more popular.
*   **FIFO (First-In, First-Out):** Visualized as a strict Queue. Data enters the `[REAR]` and exits the `[FRONT]`, regardless of how often it is accessed.

## 🏃‍♂️ How to Run Locally

This project requires three separate terminal windows to run the different layers of the stack.

### Prerequisites
*   Node.js (v16+)
*   G++ compiler (MinGW for Windows)
*   MongoDB running locally on `mongodb://127.0.0.1:27017`

### 1. Start the C++ Cache Engine
```bash
cd engine
g++ src/Cache.cpp src/main.cpp -o SmartCacheEngine.exe -lws2_32
./SmartCacheEngine.exe
```

### 2. Start the Node.js Server
```bash
cd server
npm install
npm run dev
```

### 3. Start the React Frontend
```bash
cd client
npm install
npm run dev
```

Open your browser to `http://localhost:5173` to view the dashboard!
