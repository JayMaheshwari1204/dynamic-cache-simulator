#include <iostream>
#include <string>
#include <sstream>
#include <vector>
#include "Cache.h"

#ifdef _WIN32
#include <winsock2.h>
#include <ws2tcpip.h>
#pragma comment(lib, "ws2_32.lib")
#else
#include <sys/socket.h>
#include <netinet/in.h>
#include <unistd.h>
#endif

#define PORT 8080
#define BUFFER_SIZE 4096

int currentCapacity = 100;
EvictionStrategy currentStrategy = LRU;
SmartCache cache(currentCapacity); // Default Capacity

std::vector<std::string> splitString(const std::string& str) {
    std::vector<std::string> tokens;
    std::stringstream ss(str);
    std::string token;
    while (ss >> token) {
        tokens.push_back(token);
    }
    return tokens;
}

std::string processCommand(const std::string& cmdLine) {
    std::vector<std::string> args = splitString(cmdLine);
    if (args.empty()) return "{\"status\":\"error\", \"message\":\"empty command\"}\n";

    std::string cmd = args[0];

    if (cmd == "GET" && args.size() >= 2) {
        std::string key = args[1];
        std::string val = cache.get(key);
        if (val.empty()) {
            return "{\"status\":\"miss\"}\n";
        } else {
            return "{\"status\":\"hit\", \"value\":\"" + val + "\"}\n";
        }
    } 
    else if (cmd == "SET" && args.size() >= 3) {
        std::string key = args[1];
        std::string val = args[2];
        int ttl = 0;
        if (args.size() >= 4) {
            ttl = std::stoi(args[3]);
        }
        cache.put(key, val, ttl);
        return "{\"status\":\"ok\"}\n";
    } 
    else if (cmd == "DEL" && args.size() >= 2) {
        std::string key = args[1];
        bool removed = cache.remove(key);
        return removed ? "{\"status\":\"ok\"}\n" : "{\"status\":\"not_found\"}\n";
    }
    else if (cmd == "STATE") {
        std::vector<std::string> state = cache.getCacheState();
        std::string json = "{\"status\":\"ok\", \"state\":[";
        for (size_t i = 0; i < state.size(); ++i) {
            json += "\"" + state[i] + "\"";
            if (i < state.size() - 1) json += ", ";
        }
        json += "]}\n";
        return json;
    }
    else if (cmd == "CONFIG" && args.size() >= 3) {
        std::string param = args[1];
        std::string value = args[2];
        if (param == "CAPACITY") {
            currentCapacity = std::stoi(value);
            cache.config(currentCapacity, currentStrategy);
            return "{\"status\":\"ok\"}\n";
        } else if (param == "STRATEGY") {
            if (value == "LRU") currentStrategy = LRU;
            else if (value == "LFU") currentStrategy = LFU;
            else if (value == "FIFO") currentStrategy = FIFO;
            cache.config(currentCapacity, currentStrategy);
            return "{\"status\":\"ok\"}\n";
        }
    }

    return "{\"status\":\"error\", \"message\":\"invalid command\"}\n";
}

int main() {
#ifdef _WIN32
    WSADATA wsaData;
    if (WSAStartup(MAKEWORD(2, 2), &wsaData) != 0) {
        std::cerr << "WSAStartup failed.\n";
        return 1;
    }
#endif

    int server_fd;
    struct sockaddr_in address;
    int opt = 1;

    // Create socket file descriptor
    server_fd = socket(AF_INET, SOCK_STREAM, 0);
    if (server_fd == 0) {
        std::cerr << "Socket failed\n";
        return 1;
    }

    // Attach socket to the port
#ifdef _WIN32
    setsockopt(server_fd, SOL_SOCKET, SO_REUSEADDR, (const char*)&opt, sizeof(opt));
#else
    setsockopt(server_fd, SOL_SOCKET, SO_REUSEADDR | SO_REUSEPORT, &opt, sizeof(opt));
#endif

    address.sin_family = AF_INET;
    address.sin_addr.s_addr = INADDR_ANY;
    address.sin_port = htons(PORT);

    if (bind(server_fd, (struct sockaddr*)&address, sizeof(address)) < 0) {
        std::cerr << "Bind failed\n";
        return 1;
    }

    if (listen(server_fd, 3) < 0) {
        std::cerr << "Listen failed\n";
        return 1;
    }

    std::cout << "Smart Cache C++ Engine listening on port " << PORT << "\n";

    while (true) {
        int addrlen = sizeof(address);
        int new_socket = accept(server_fd, (struct sockaddr*)&address, (socklen_t*)&addrlen);
        if (new_socket < 0) {
            std::cerr << "Accept failed\n";
            continue;
        }

        char buffer[BUFFER_SIZE] = {0};
        int valread = recv(new_socket, buffer, BUFFER_SIZE, 0);
        if (valread > 0) {
            std::string command(buffer);
            // Clean up newline characters
            command.erase(command.find_last_not_of(" \n\r\t") + 1);
            
            std::string response = processCommand(command);
            send(new_socket, response.c_str(), response.length(), 0);
        }

#ifdef _WIN32
        closesocket(new_socket);
#else
        close(new_socket);
#endif
    }

#ifdef _WIN32
    WSACleanup();
#endif
    return 0;
}
