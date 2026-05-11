#ifndef CACHE_H
#define CACHE_H

#include <iostream>
#include <unordered_map>
#include <string>
#include <mutex>
#include <chrono>
#include <queue>
#include <vector>
#include <thread>
#include <atomic>

struct CacheNode {
    std::string key;
    std::string value;
    int freq;
    long long expireAt; // Timestamp in milliseconds
    long long insertTime; // For FIFO
    CacheNode* prev;
    CacheNode* next;

    CacheNode(std::string k, std::string v, long long exp) 
        : key(k), value(v), freq(1), expireAt(exp), insertTime(0), prev(nullptr), next(nullptr) {}
};

enum EvictionStrategy {
    LRU,
    LFU,
    FIFO
};

// Custom Doubly Linked List
class DoublyLinkedList {
private:
    CacheNode* head;
    CacheNode* tail;

public:
    DoublyLinkedList();
    void addNode(CacheNode* node);
    void removeNode(CacheNode* node);
    void moveToHead(CacheNode* node);
    CacheNode* removeTail();
    CacheNode* getHead() const { return head->next; }
};

// Priority Queue stores pairs of <expireAt, key> to act as a min-heap
typedef std::pair<long long, std::string> TTLPair;

class SmartCache {
private:
    int capacity;
    EvictionStrategy strategy;
    std::unordered_map<std::string, CacheNode*> cacheMap;
    DoublyLinkedList lruList; // Tracks recently used and insertion order
    std::priority_queue<TTLPair, std::vector<TTLPair>, std::greater<TTLPair>> ttlQueue; // Min-Heap for TTL

    std::mutex mtx; // Thread safety
    std::atomic<bool> running;
    std::thread cleanupThread;

    void cleanupTask();
    long long getCurrentTimeMs();
    void evictNode();

public:
    SmartCache(int cap);
    ~SmartCache();

    void put(std::string key, std::string value, int ttlMs = 0);
    std::string get(std::string key);
    bool remove(std::string key);
    void clear();
    void config(int newCapacity, EvictionStrategy newStrategy);

    // For visualization/debugging
    std::vector<std::string> getCacheState();
};

#endif // CACHE_H
