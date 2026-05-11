cmake_minimum_required(VERSION 3.10)
project(SmartCacheEngine)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED True)

# Add all source files
file(GLOB SOURCES "src/*.cpp")

add_executable(SmartCacheEngine ${SOURCES})

if(WIN32)
    target_link_libraries(SmartCacheEngine ws2_32)
endif()
