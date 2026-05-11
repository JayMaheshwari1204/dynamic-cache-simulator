#include "Cache.h"

// --- Doubly Linked List Implementation ---

DoublyLinkedList::DoublyLinkedList() {
    head = new CacheNode("", "", 0);
    tail = new CacheNode("", "", 0);
    head->next = tail;
    tail->prev = head;
}

void DoublyLinkedList::addNode(CacheNode* node) {
    node->prev = head;
    node->next = head->next;
    head->next->prev = node;
    head->next = node;
}

void DoublyLinkedList::removeNode(CacheNode* node) {
    CacheNode* prevNode = node->prev;
    CacheNode* nextNode = node->next;
    prevNode->next = nextNode;
    nextNode->prev = prevNode;
}

void DoublyLinkedList::moveToHead(CacheNode* node) {
    removeNode(node);
    addNode(node);
}

CacheNode* DoublyLinkedList::removeTail() {
    CacheNode* res = tail->prev;
    if (res == head) return nullptr; // List is empty
    removeNode(res);
    return res;
}


// --- Smart Cache Implementation ---

SmartCache::SmartCache(int cap) : capacity(cap), strategy(LRU), running(true) {
    // Start background cleanup thread for TTL
    cleanupThread = std::thread(&SmartCache::cleanupTask, this);
}

SmartCache::~SmartCache() {
    running = false;
    if (cleanupThread.joinable()) {
        cleanupThread.join();
    }
    clear();
}

long long SmartCache::getCurrentTimeMs() {
    return std::chrono::duration_cast<std::chrono::milliseconds>(
        std::chrono::system_clock::now().time_since_epoch()
    ).count();
}

void SmartCache::cleanupTask() {
    while (running) {
        std::this_thread::sleep_for(std::chrono::milliseconds(100)); // Run every 100ms
        std::lock_guard<std::mutex> lock(mtx);
        long long now = getCurrentTimeMs();

        while (!ttlQueue.empty()) {
            auto topItem = ttlQueue.top();
            long long expireAt = topItem.first;
            std::string key = topItem.second;

            if (expireAt > 0 && expireAt <= now) {
                // Node might have expired
                ttlQueue.pop();
                
                // Verify it still exists in the map and the expiration time hasn't been updated
                if (cacheMap.find(key) != cacheMap.end() && cacheMap[key]->expireAt == expireAt) {
                    CacheNode* node = cacheMap[key];
                    lruList.removeNode(node);
                    cacheMap.erase(key);
                    delete node;
                }
            } else {
                break; // Top item hasn't expired, so others haven't either
            }
        }
    }
}

void SmartCache::evictNode() {
    if (cacheMap.empty()) return;

    CacheNode* nodeToEvict = nullptr;

    if (strategy == LRU || strategy == FIFO) {
        // Since we don't moveToHead in FIFO on 'get', the tail is the oldest inserted.
        // For LRU, the tail is the least recently used.
        nodeToEvict = lruList.removeTail();
    } else if (strategy == LFU) {
        // Find node with minimum frequency
        CacheNode* curr = lruList.getHead();
        nodeToEvict = curr;
        int minFreq = curr ? curr->freq : 0;
        
        while (curr && curr->key != "") {
            if (curr->freq <= minFreq) { // <= to break ties with LRU (tail-wards)
                minFreq = curr->freq;
                nodeToEvict = curr;
            }
            curr = curr->next;
        }
        if (nodeToEvict) {
            lruList.removeNode(nodeToEvict);
        }
    }

    if (nodeToEvict) {
        cacheMap.erase(nodeToEvict->key);
        delete nodeToEvict;
    }
}

void SmartCache::put(std::string key, std::string value, int ttlMs) {
    std::lock_guard<std::mutex> lock(mtx);
    
    long long expireAt = ttlMs > 0 ? getCurrentTimeMs() + ttlMs : 0;

    if (cacheMap.find(key) != cacheMap.end()) {
        // Update existing
        CacheNode* node = cacheMap[key];
        node->value = value;
        node->freq++;
        node->expireAt = expireAt;
        if (strategy != FIFO) {
            lruList.moveToHead(node);
        }
        if (ttlMs > 0) {
            ttlQueue.push({expireAt, key});
        }
    } else {
        // Insert new
        while (cacheMap.size() >= capacity) {
            evictNode();
        }
        CacheNode* newNode = new CacheNode(key, value, expireAt);
        newNode->insertTime = getCurrentTimeMs();
        cacheMap[key] = newNode;
        lruList.addNode(newNode);
        if (ttlMs > 0) {
            ttlQueue.push({expireAt, key});
        }
    }
}

std::string SmartCache::get(std::string key) {
    std::lock_guard<std::mutex> lock(mtx);

    if (cacheMap.find(key) == cacheMap.end()) {
        return ""; // Cache miss
    }

    CacheNode* node = cacheMap[key];
    
    // Check TTL manually on read just in case
    if (node->expireAt > 0 && node->expireAt <= getCurrentTimeMs()) {
        // Expired
        lruList.removeNode(node);
        cacheMap.erase(key);
        delete node;
        return ""; // Cache miss due to expiration
    }

    // Cache hit
    node->freq++;
    if (strategy != FIFO) {
        lruList.moveToHead(node);
    }
    return node->value;
}

bool SmartCache::remove(std::string key) {
    std::lock_guard<std::mutex> lock(mtx);
    
    if (cacheMap.find(key) == cacheMap.end()) {
        return false;
    }

    CacheNode* node = cacheMap[key];
    lruList.removeNode(node);
    cacheMap.erase(key);
    delete node;
    return true;
}

void SmartCache::clear() {
    std::lock_guard<std::mutex> lock(mtx);
    for (auto& pair : cacheMap) {
        delete pair.second;
    }
    cacheMap.clear();
    
    // Re-init empty list
    while(lruList.removeTail() != nullptr) {}
    while(!ttlQueue.empty()) ttlQueue.pop();
}

void SmartCache::config(int newCapacity, EvictionStrategy newStrategy) {
    std::lock_guard<std::mutex> lock(mtx);
    capacity = newCapacity;
    strategy = newStrategy;
    
    // Evict if we shrunk
    while (cacheMap.size() > capacity) {
        evictNode();
    }
}

std::vector<std::string> SmartCache::getCacheState() {
    std::lock_guard<std::mutex> lock(mtx);
    std::vector<std::string> state;
    CacheNode* curr = lruList.getHead();
    while (curr && curr->key != "") { // Stop at tail dummy node
        state.push_back(curr->key + ":" + curr->value + ":" + std::to_string(curr->freq));
        curr = curr->next;
    }
    return state;
}
