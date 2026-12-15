# Linux 网络知识点整理（主表 47–77 课｜面试求职优先）

> 整理范围：唯一课程表 `1.0课程总览/2612月为止课程清单日常更新版.md` 中 **S14 Linux 直播主线课程 第 47–77 课**（共 31 节，约 98 时 52 分），不含 S16 加餐。
> 资料根目录：`D:\caige_PersonalKnowledgeBase\规划\01_规划\C++学习路线\课件以及老师的代码\`
> 文中所有路径均相对该根目录。星级说明：★★★ 面试必背/高频；★★ 面试常问或写代码必用；★ 了解/低频。

---

## 0. 资料索引与章节对应

### 0.1 章节 ↔ 主表课次 ↔ 课件 ↔ 代码 ↔ 板书

> 课件均位于 `Linux课件2025/Linux 网络编程/`，每章同时有同名 `.pdf` 和 `.md`（本文内容全部取自 `.md`，图形与推导以 `.pdf` 为准）。
> 老师代码均位于 `Linux课件2025/Linux系统编程老师的代码和板书113-master/`，其中 `lesson` 编号与主表课次**不是一一对应**。
> 板书均位于 `Linux课件2025/Linux系统编程老师的代码和板书113-master/课堂板书/`。

| 章 | 主题 | 主表课次（按标题推断） | 课件 | 老师代码 | 板书截图 |
|---|---|---|---|---|---|
| 1 | 网络基础概念 | 47–49 | `1 网络基础概念.md/.pdf` | `lesson37`–`lesson40`（UDP/TCP 示例） | `20250401_网络.png`、`20250403_网络基础done.png` |
| 2 | Socket 编程 UDP | 50–51 | `2 Socket编程UDP.md/.pdf` | `lesson37`–`lesson40`（UdpServer、dictserver、ChatServer） | `20250408_udpSocket.png`、`20250410_udp_chat.png` |
| 3 | Socket 编程 TCP | 52–53 | `3 Socket编程TCP.md/.pdf` | `lesson40/4. TcpEchoServer/`、`lesson41`–`lesson42/NetCal/` | `20250413_tcpsocket.png` |
| 4 | 应用层自定义协议与序列化 | 54–57 | `4 应用层自定义协议与序列化.md/.pdf` | `lesson41/NetCal/Protocol.hpp`、`lesson42`、`lesson52/Protocol.hpp` | `20250413_序列化和反序列化.png`、`20250415_json.png` |
| 5 | 应用层协议 HTTP | 58–61 | `5 应用层协议HTTP.md/.pdf` | `lesson43/Http/`–`lesson47/`（`Http.hpp`、`TcpServer.hpp`、`Socket.hpp`、`Util.hpp`） | `20250420_http开始.png`、`20250422_http1.png`、`20250422_http_2.png`、`20250422_http3.png`、`20250429_httpdone.png` |
| 6 | 传输层协议 UDP | 62 | `6 传输层协议UDP.md/.pdf` | 同上，配合 `UdpServer.hpp` | `20250507_tcp.png` |
| 7 | 传输层协议 TCP | 62–65 | `7 传输层协议TCP.md/.pdf` | 同上，配合 `TcpServer.hpp` | `20250507_tcp.png`、`20250510_tcp2.png`、`20250513_滑动窗口.png`、`2025_05_15_tcp_done.png` |
| 8 | 网络层（IP） | 66–67 | `8 网络层.md/.pdf` | 无对应独立代码 | `20250518_IP.png`、`20250520_IP.png` |
| 9 | 数据链路层 | 68–70 | `9 数据链路层.md/.pdf` | 无对应独立代码 | `20250522_ip分片.png`、`20250524_mac帧.png` |
| 10 | NAT、代理服务、内网穿透 | 70–71 | `10 NAT、代理服务、内网穿透.md/.pdf` | 无对应独立代码 | 线上画图（见 `20250607_结课.png`） |
| 11 | 五种 IO 模型与非阻塞 IO | 72 | `11 五种IO模型与非阻塞IO.md/.pdf` | `lesson48/1.test/testNonBlock.cc` | `20250527_select.png` |
| 12 | 多路转接 select | 72–73 | `12 多路转接select.md/.pdf` | `lesson48/2.SelectServer/`、`lesson49/2.SelectServer/`（`SelectServer.hpp`） | `20250527_select.png` |
| 13 | 多路转接 epoll（含 poll） | 73–75 | `13 多路转接epoll.md/.pdf` | `lesson49/3.poll/PollServer.hpp`、`lesson50/4.EpollServer/EpollServer.hpp`、`lesson50/1.test/` | `20250529_poll.png`、`20250603_epoll.png`、`20250605_Reactor开始.png` |
| 14 | Reactor 反应堆模式 | 76–77 | `14 Reactor反应堆模式.md/.pdf` | `lesson51/`（`Epoller.hpp`、`Connection.hpp`、`Listener.hpp`、`TcpServer.hpp`）、`lesson52/`（`Reactor.hpp`、`Channel.hpp`、`Epoller.hpp`、`Listener.hpp`、`Connection.hpp`、`NetCal.hpp`、`Protocol.hpp`） | `20250605_Reactor开始.png`、`20250607_结课.png` |

### 0.2 主表 47–77 课次原文（用于对照学习足迹）

`47 2025-03-30-2_网络基础` · `48 2025-04-01_网络基础` · `49 2025-04-03_socket编程基础` · `50 2025-04-08-UDP套接字` · `51 2025-04-10_UdpSocket` · `52 2025-04-13_TcpSocket` · `53 2025-04-13_tcp_socket` · `54 2025-04-15_序列化和反序列化` · `55 2025-04-17-自定义协议` · `56 2025-04-20-1_自定义协议` · `57 2025-04-20-2_守护进程-应用层协议` · `58 2025-04-22_Http协议的理解` · `59 2025-04-24_HTTP2` · `60 2025-04-27_重定向_cookie_session` · `61 2025-04-29_cookie_session_传输层` · `62 2025-05-07_UDP与TCP原理` · `63 2025-05-10_TCP可靠性` · `64 2025-05-13_TCP可靠性与效率` · `65 2025-05-15_Tcp_done` · `66 2025-05-18_IP` · `67 2025-05-20_子网划分_运营商` · `68 2025-05-22_1-数据链路层` · `69 2025-05-22_2-数据链路层（下）` · `70 2025-05-24_1-数据链路层` · `71 2025-05-24_2-内网穿透等其他话题` · `72 2025-05-27_非阻塞与select` · `73 2025-05-29_select_poll` · `74 2025-06-03_epoll` · `75 2025-06-05_Epoll_LT_ET` · `76 2025-06-07_1-Reactor` · `77 2025-06-07_2-Linux结课`

---

## 1. 面试高频 Top 清单（先背这些）

| 排名 | 考点 | 星级 | 所在章 | 一句话答案入口 |
|---|---|---|---|---|
| 1 | TCP 三次握手 / 四次挥手 / 状态机 | ★★★ | 第 7 章 | 见 7.4 |
| 2 | TCP 如何保证可靠传输 | ★★★ | 第 7 章 | 见 7.12 |
| 3 | 滑动窗口 / 流量控制 / 拥塞控制 / 快重传 | ★★★ | 第 7 章 | 见 7.6–7.9 |
| 4 | TIME_WAIT 与 CLOSE_WAIT 的原因与排查 | ★★★ | 第 7 章 | 见 7.5 |
| 5 | select / poll / epoll 三者对比 | ★★★ | 第 12–13 章 | 见 13.7 |
| 6 | epoll 的 LT 与 ET 模式，ET 为什么必须非阻塞 | ★★★ | 第 13 章 | 见 13.8 |
| 7 | 五种 IO 模型、同步/异步、阻塞/非阻塞 | ★★★ | 第 11 章 | 见 11.1 |
| 8 | TCP 粘包原因及解决方案、自定义协议 | ★★★ | 第 4、7 章 | 见 4.3、7.10 |
| 9 | HTTP 请求/响应格式、GET 与 POST 区别、常见状态码 | ★★★ | 第 5 章 | 见 5.2–5.4 |
| 10 | HTTP 长连接、Cookie/Session、重定向 301/302 | ★★ | 第 5 章 | 见 5.5–5.6 |
| 11 | Reactor 模型、One Thread One Loop | ★★ | 第 14 章 | 见 14.1 |
| 12 | TCP 与 UDP 区别及各自适用场景 | ★★★ | 第 6、7 章 | 见 6.2、7.13 |
| 13 | IP 分片、MTU 与 MSS 的关系 | ★★ | 第 8–9 章 | 见 9.4 |
| 14 | NAT / NAPT、正向代理与反向代理区别 | ★★ | 第 10 章 | 见 10.1–10.2 |
| 15 | 如何用 UDP 实现可靠传输（经典开放题） | ★★ | 第 7 章 | 见 7.14 |
| 16 | 服务器并发模型演进：单连接→多进程→多线程→线程池→epoll→Reactor | ★★ | 第 3、13、14 章 | 见 3.4、14.2 |

---

## 2. 第 1 章 网络基础概念（47–49 课）

**课件**：`Linux课件2025/Linux 网络编程/1 网络基础概念.md`（同名 PDF）
**板书**：`课堂板书/20250401_网络.png`、`20250403_网络基础done.png`

### 2.1 网络与协议（★★）
- 网络发展：独立模式 → 网络互联 → 局域网 LAN → 广域网 WAN；“局域网/广域网”只是相对概念。
- **协议 = 约定**。完整协议需要多方遵守共同标准；标准组织包括 IEEE（802 系列）、ISO（OSI）、ITU、IETF（RFC）、ETSI 等。
- 协议的朴素理解：**协议就是通信双方都认识的结构化的数据类型**（同一份 `struct protocol`）。
- 分层的目的：**模块化、解耦合、降低维护成本**。

### 2.2 OSI 七层与 TCP/IP 四层/五层（★★★）
- OSI 七层：物理、数据链路、网络、传输、会话、表示、应用；复杂不实用，会话层/表示层无法真正落地到操作系统，工程实践最终是五层。
- TCP/IP 五层（或四层，常略去物理层）：
  - 物理层：光/电信号传递，集线器 Hub。
  - 数据链路层：帧同步、冲突检测、差错校验，交换机 Switch。
  - 网络层：地址管理和路由选择，IP 协议，路由器 Router。
  - 传输层：两台主机之间数据传输，TCP/UDP。
  - 应用层：应用间沟通，SMTP/FTP/Telnet/HTTP 等，**网络编程主要针对应用层**。
- 主机/路由器/交换机/集线器各实现的层次（大致）：
  - 主机：传输层到物理层；
  - 路由器：网络层到物理层；
  - 交换机：数据链路层到物理层；
  - 集线器：仅物理层。
  - 注意“并不绝对”：三层交换机也能转发、路由器也可做端口转发。
- **为什么要有 TCP/IP**：本质是**通信主机之间距离变远**，通信特征变化带来新问题。

### 2.3 数据封装、解包与分用（★★★）
- 报文 = 报头（header）+ 有效载荷（payload）。
- 不同层称谓：传输层 **段（segment）**、网络层 **数据报（datagram）**、链路层 **帧（frame）**。
- 发送：自上而下逐层加首部（**封装 Encapsulation**）；接收：自底向上逐层剥首部，并按首部“上层协议字段”交给对应上层（**分用/解包**）。
- 学习任何协议要问两个问题：**如何解包？如何把有效载荷交付给上层？**

### 2.4 局域网、MAC、IP（★★）
- 局域网内每台主机要有唯一标识：**MAC 地址**（48 位、6 字节，16 进制冒号表示，如 `08:00:27:03:fb:19`，网卡出厂固化）。
- 以太网任何时刻只允许一台机器发送；多台同时发送会**数据碰撞**，需要碰撞检测/避免。
- 无交换机时，一个以太网是一个碰撞域；主机通过**目标 MAC 地址**判断是否发给自己的报文。
- **IP 地址**：IPv4 是 4 字节 32 位整数，点分十进制（每段 0–255）。
- **IP 与 MAC 的区别**：
  - IP 地址：长途目标，整个路由过程中**目的 IP 一直不变**（后续 NAT 会修正）；
  - MAC 地址：下一阶段目标，**每一跳都在变**。
  - 目的 IP 是路由选择的重要依据，MAC 是局域网转发的重要依据。
- IP 网络层的意义：提供网络虚拟层，屏蔽底层网络差异。

### 2.5 端口号与 socket（★★★）
- 数据到达主机不是目的，**交付给主机内的进程**才是目的。
- **端口号（port）**：2 字节 16 位整数，标识主机上的一个进程/网络应用。
- 范围：`0–1023` 知名端口（HTTP 80、HTTPS 443、SSH 22、FTP 21、Telnet 23）；`1024–65535` 操作系统动态分配（客户端端口来自这里）。
- 知名端口可 `cat /etc/services` 查看；自己写程序要避开。
- 端口号与 PID 都能标识进程，但不用 PID 是因为会让**系统进程管理与网络强耦合**。
- **一个端口号只能被一个进程占用；一个进程可以绑定多个端口号**（第 6 章再次提问）。
- 五元组 `{源IP, 源端口, 目的IP, 目的端口, 协议号}` 标识一个通信（`netstat -n` 查看）。
- 四元组 `{srcIp, srcPort, dstIp, dstPort}` 标识“唯一的两端进程”。
- **socket = IP + port**；网络通信的本质也是进程间通信。
- **传输层属于内核**，网络编程调用的是传输层提供的系统调用。

### 2.6 TCP / UDP 初识（★★★）
- TCP：有连接、可靠传输、面向字节流。
- UDP：无连接、不可靠传输、面向数据报。

### 2.7 网络字节序（★★★）
- 内存地址从低到高对应数据先发到后发；TCP/IP 规定网络数据流采用**大端字节序（低地址高字节）**。
- 所有发送到网络上的数据都必须是大端；主机是小端则需转换。
- 转换函数命名：`h` host，`n` network，`l` 32 位，`s` 16 位：`htonl`、`htons`、`ntohl`、`ntohs`。

### 2.8 socket 编程接口与地址结构（★★★）
```c
int socket(int domain, int type, int protocol);              // 创建 socket fd
int bind(int sockfd, const struct sockaddr *addr, socklen_t len); // 绑定 IP+port（服务器）
int listen(int sockfd, int backlog);                          // 开始监听（TCP 服务器）
int accept(int sockfd, struct sockaddr *addr, socklen_t *len);// 接受连接（TCP 服务器）
int connect(int sockfd, const struct sockaddr *addr, socklen_t len); // 发起连接（TCP 客户端）
```
- `AF_INET` IPv4；`SOCK_DGRAM` UDP；`SOCK_STREAM` TCP；`protocol` 填 0。
- `struct sockaddr` 是通用抽象类型，实际 IPv4 用 `struct sockaddr_in`（`netinet/in.h`），包含地址类型、端口号、IP 地址；使用时强转 `(struct sockaddr*)`。
- `sin_addr` 是 `struct in_addr`，内部 32 位 IP。
- 课件里的封装宏：`#define CONV(addr_ptr) ((struct sockaddr *)addr_ptr)`（见 `lesson40/4. TcpEchoServer/Common.hpp`）。

---

## 3. 第 2 章 Socket 编程 UDP（50–51 课）

**课件**：`Linux课件2025/Linux 网络编程/2 Socket编程UDP.md`
**代码**：`lesson37/`–`lesson40/`（`UdpServer.hpp`、`UdpClient.cc`、`lesson39/2. dictserver/`、`lesson40/3.ChatServer/`、`lesson40/2. dictserver/`）
**板书**：`20250408_udpSocket.png`、`20250410_udp_chat.png`

### 3.1 关键 API（★★★）
- `ssize_t recvfrom(int fd, void *buf, size_t len, int flags, struct sockaddr *src_addr, socklen_t *addrlen);`
- `ssize_t sendto(int fd, const void *buf, size_t len, int flags, const struct sockaddr *dst_addr, socklen_t addrlen);`
- 接收时 `socklen_t len = sizeof(peer)` 必须按实际结构体大小填写，不能乱写；`recvfrom` 会回传对端地址。
- 读到的 `n` 字节要手动补 `\0` 再当字符串打印。

### 3.2 服务器三步固定套路（★★★）
1. `socket(AF_INET, SOCK_DGRAM, 0)` 创建 socket fd（本质是文件描述符）；
2. 填 `sockaddr_in`：`sin_family=AF_INET`、`sin_port=htons(port)`、`sin_addr.s_addr=INADDR_ANY`，再 `bind`；
3. 循环 `recvfrom` → 处理业务 → `sendto` 回给对端。

**INADDR_ANY（★★）**：值为 0，表示绑定本机任意 IP/网卡。云服务器不允许直接 bind 公网 IP；服务器不推荐 bind 明确 IP，推荐 `INADDR_ANY`，可省去确定从哪个网卡/IP 收数据。

### 3.3 客户端要不要 bind（★★★）
- 客户端**必须**有端口，但**不需要显式 bind**，首次 `sendto` 时由 OS 自动随机 bind。
- 原因：服务器端口必须众所周知、固定；客户端数量多，应随机分配端口。若客户端显式 bind 固定端口，同一台机器上多个客户端会端口冲突。
- 服务器也可以不 bind，但每次启动端口都不同，客户端无法连接。

### 3.4 服务器版本演进（UDP）（★★）
- V1：EchoServer（收什么回什么）。
- V2：DictServer（读 `dict.txt` 构建 `unordered_map`，用 `std::function<void(const string&, string*)>` 注入业务回调）。
- V2 封装版：`udp_socket.hpp` + `udp_server.hpp` + `udp_client.hpp` 分层封装（课堂存档代码）。
- 客户端支持全双工：一个 `sockfd` 同时读和写，可开两个线程分别收发（`Thread<ThreadData>` 的 recver / sender 线程），演示 UDP 全双工。
- 业务与网络解耦：服务器只负责收包，通过回调 `_func` 处理，主函数注册 `Execute` 翻译函数。

### 3.5 地址转换函数（★★★）
- `inet_pton` / `inet_ntop`：字符串与 `in_addr` 互转，同时支持 IPv4/IPv6，参数为 `void*`。
- `inet_aton` / `inet_addr` / `inet_ntoa`：仅 IPv4。
- **`inet_ntoa` 返回内部静态存储区**，多次调用会互相覆盖；**非线程安全**（APUE 明确指出）；多线程环境推荐 `inet_ntop`，由调用者提供缓冲区。
- 课件附带 `remove_if` + `erase` 的样例（用来演示：`remove_if` 只把要删除元素移到尾部并返回分界迭代器，并不会真正删除，需配合 `erase`）。

---

## 4. 第 3 章 Socket 编程 TCP（52–53 课）

**课件**：`Linux课件2025/Linux 网络编程/3 Socket编程TCP.md`
**代码**：`lesson40/4. TcpEchoServer/TcpServer.hpp`、`TcpClient.cc`、`Thread.hpp`、`ThreadPool.hpp`、`Command.hpp`；`lesson41/NetCal/`、`lesson42/NetCal/`
**板书**：`20250413_tcpsocket.png`

### 4.1 关键 API 要点（★★★）
- `socket()` 返回文件描述符，之后可像文件一样 `read`/`write`。
- `bind()` 把 sockfd 与地址端口绑定；成功返回 0。
- `listen()` 声明 sockfd 处于监听状态，`backlog` 是等待连接调度的队列大小（课件示例 5–6）。
- `accept()`：三次握手完成后由服务器调用；没有连接时**阻塞**；`addr` 是传出参数（返回客户端地址），`addrlen` 是**传入传出参数**（传入缓冲区大小，传出实际长度）；传 NULL 表示不关心对端地址。
- `accept` 返回的是**新的 fd**（用于与客户端通信），与原监听 fd 分开。
- `connect()` 参数与 `bind` 相同，区别：`bind` 是自己地址，`connect` 是对端地址；成功返回 0。
- `connect` 成功后客户端**自动完成本地 bind**，直接用该 fd 通信。

### 4.2 服务器初始化套路与细节（★★★）
```c
_listensock = socket(AF_INET, SOCK_STREAM, 0);
int opt = 1;
setsockopt(_listensock, SOL_SOCKET, SO_REUSEADDR | SO_REUSEPORT, &opt, sizeof(opt));
// 填 sockaddr_in：AF_INET、htons(_port)、htonl(INADDR_ANY)
bind(...); listen(_listensock, default_backlog);
// 循环
int sockfd = accept(_listensock, ...);
Service(sockfd);
close(sockfd);
```
- `SO_REUSEADDR`/`SO_REUSEPORT`：解决 TIME_WAIT 导致端口无法立即重新监听的问题（第 7 章详述）。
- `read` 返回值：`>0` 读到数据；`0` 表示**对端关闭连接（文件结尾）**；`<0` 出错。
- 服务器收到 SIGPIPE 等信号问题在后续课程讨论（课件 `Comm.hpp` 在 `lesson40/4. TcpEchoServer/Common.hpp`）。

### 4.3 服务器版本演进（★★★ 面试常问“如何支持多客户端”）
- **V1 单连接 Echo**：accept 后一直循环 read，无法再次 accept。第二个客户端连不上，原因是**第一个连接的处理占住了主循环**。
- **V2 多进程**：每个连接 `fork()` 子进程；子进程再 `fork()` 一次让**孙子进程**处理连接，子进程退出、父进程 `waitpid` 回收 → 避免僵尸进程/孤儿进程被系统领养。
  - 父进程要 `close(sockfd)` 关闭自己持有的新连接 fd；子进程要 `close(_listensock)`。
- **V3 多线程**：每个连接创建一个线程，`Thread.hpp` 封装。
- **V3-1 多线程远程命令执行**：`Command.hpp` 解析命令并在服务器执行。
- **V4 线程池**：`ThreadPool.hpp`（第 44–46 课内容前置：信号量/日志/线程池）。
- 演进主线：单连接 → 多进程 → 多线程 → 线程池 → 多路转接（select/poll/epoll）→ Reactor。

### 4.4 测试“多个连接”的实验结论（★★）
- 再启动一个客户端连不上，不是网络问题，而是服务器 V1 的 `Service(sockfd)` 是死循环，不会回到 `accept`。
- **服务器一定要避免阻塞在一个连接上**，这就是后面多路转接的动机。

---

## 5. 第 4 章 应用层自定义协议与序列化（54–57 课）

**课件**：`Linux课件2025/Linux 网络编程/4 应用层自定义协议与序列化.md`
**代码**：`lesson41/NetCal/Protocol.hpp`、`Socket.hpp`、`TcpServer.hpp`、`TcpClient.cc`；`lesson42/NetCal/`；`lesson52/Protocol.hpp`、`NetCal.hpp`
**板书**：`20250413_序列化和反序列化.png`、`20250415_json.png`

### 5.1 应用层协议与序列化（★★★）
- 应用层协议 = 双方约定好的**结构化数据**（“协议就是一种约定”）。
- 网络版计算器两种约定：
  1. 纯字符串约定，如 `"1+2"`；
  2. 定义结构体，按规则转成字符串发送，接收端再转回结构体 → **序列化 / 反序列化**。
- 只要双方能按约定正确解析，就是合法的应用层协议。
- 实现手段：**jsoncpp**（C++ JSON 库）。
- `Socket` 类用**模板方法模式**：`BuildListenSocketMethod`（Create→Bind→Listen）、`BuildConnectSocketMethod`（Create→Connect）、`BuildNormalSocketMethod`。

### 5.2 JSON / jsoncpp 要点（★★）
- 序列化：`Json::Value::toStyledString()`（带格式）、`Json::StreamWriter`（可定制缩进换行）、`Json::FastWriter`（更快、无多余空格换行）。
- 反序列化：`Json::Reader`、`Json::CharReader`、`parseFromStream` / `parse`。
- `Json::Value` 支持以 key 或数组下标访问、`operator=` 赋值各类类型、`append()` 追加数组元素。
- 课堂协议实际使用 `Json::FastWriter` 序列化，报文字段：`x`、`y`、`oper`；响应有 `result`、`code`。
- 代码位置：`lesson52/Protocol.hpp`（`Request`/`Response` 的 `Serialize`/`Deserialize`）。

### 5.3 TCP 流式数据与粘包处理（★★★ 必考）
- 两个问题：
  1. 你如何保证每次读取能读完请求缓冲区所有内容？
  2. 如何保证读到的就是**一个完整的请求**（而不是半个/多个）？
- 课堂协议格式：`len\nx op y\n`，其中 `len` 是正文长度，`\n` 不属于报文体。
- `Encode`：`len + "\n" + message + "\n"`。
- `Decode` 思路：
  1. `find("\n")` 找长度字段结尾；
  2. 解析出 `messagelen`；
  3. `total = lens.size() + messagelen + 2 * 换行长度`；
  4. 如果 `package.size() < total` → 数据不完整，返回 false（**先收着继续读**）；
  5. 否则截出正文，把已消费的报文从缓冲 `erase`，返回 true。
- 这段代码演示了**“长度前缀 + 分隔符”解决粘包/半包**的标准写法；实际工程里要循环 `Decode` 直到返回 false，并配合缓冲区。

### 5.4 重新理解 TCP 为什么支持全双工（★★★）
- 每个 TCP 连接在内核中既有**发送缓冲区**又有**接收缓冲区**，可同时发消息和收消息，所以一个 `sockfd` 既能读也能写，这就是全双工。
- 实际什么时候发、发多少、出错怎么办由 TCP 控制，所以叫“传输控制协议”。
- 用户态的 `read`/`write` 只是和内核缓冲区交互，`recv`/`send` 同理。

### 5.5 守护进程（57 课，★★）
- 课件附带 `Daemon.hpp`（进程间关系与守护进程），让服务脱离终端在后台运行。
- 对应加餐 `4-2 加餐 - 进程间关系与守护进程` 有更完整内容（本整理未纳入加餐范围）。

---

## 6. 第 5 章 应用层协议 HTTP（58–61 课）

**课件**：`Linux课件2025/Linux 网络编程/5 应用层协议HTTP.md`
**代码**：`lesson43/Http/`–`lesson47/`（`Http.hpp`、`TcpServer.hpp`、`Socket.hpp`、`Util.hpp`、`wwwroot/`、`html/`）
**板书**：`20250420_http开始.png`、`20250422_http1.png`、`20250422_http_2.png`、`20250422_http3.png`、`20250429_httpdone.png`

### 6.1 HTTP 基础与 URL（★★）
- HTTP 是应用层现成协议，客户端（浏览器）与服务器通信；课件称 HTTP 是“无连接、无状态”协议（无状态：服务器不保存客户端状态；无连接：早期 HTTP/1.0 每次请求都要新建连接）。
- **URL** = 网址，常见组成：协议方案、域名/IP、端口、路径、查询参数 `?`、片段 `#`。
- 特殊字符（`/ ?` 等）需**转义**：字符转 16 进制，每 2 位前面加 `%`，如 `+` → `%2B`。
- `urlencode` / `urldecode` 互逆（了解即可，课件标注）。

### 6.2 请求与响应格式（★★★）
- **HTTP 请求**：
  - 首行：`[方法] [url] [版本]`
  - Header：冒号分割的键值对，每组之间用 `\r\n` 分隔，遇到**空行**表示 Header 结束
  - Body：空行后的内容，可为空；有 Body 时 Header 中通常有 `Content-Length`
- **HTTP 响应**：
  - 首行：`[版本号] [状态码] [状态码解释]`
  - Header：同上 `\r\n` 分隔，空行结束
  - Body：空行后的内容
- 常见请求方法：
  - **GET**（重点）：请求 URL 指定资源，服务器解析后返回响应；数据通常在 URL 查询参数里。
  - **POST**（重点）：传输实体主体，通常是表单数据，数据放在请求体中，可发送大量数据。
  - PUT（上传文件/RESTful 更新）、HEAD（同 GET 但只返回响应头，验证 URL 有效性）、DELETE、OPTIONS（查询支持的方法）。
- 常用响应头：`Content-Type`、`Content-Length`、`Host`、`User-Agent`、`Referer`、`Location`、`Cookie`、`Connection`、`Accept`、`Accept-Encoding`、`Authorization`、`Date`、`Server`、`Last-Modified`、`ETag`、`Expires`。
- `Connection`：`keep-alive` 保持连接复用；`close` 请求/响应后关闭 TCP 连接。
  - **HTTP/1.1 默认持久连接（长连接）**；
  - **HTTP/1.0 默认非持久（短连接）**，需要显式设置 `Connection: keep-alive`。
- 浏览器测试服务器时还会发出 `GET /favicon.ico` 请求（课堂上看到的现象）。

### 6.3 状态码（★★★）
- 200 OK；201 Created；204 No Content。
- 301 永久重定向；302 临时重定向；307 Temporary Redirect（临时）；308 Permanent Redirect（永久）；304 Not Modified（缓存）。
- 400 Bad Request；401 Unauthorized；403 Forbidden；404 Not Found。
- 500 Internal Server Error；502 Bad Gateway；503 Service Unavailable；504 Gateway Timeout（课件写作 504 Bad Gateway，实际标准是 Gateway Timeout / 502 Bad Gateway，面试按标准答为好）。
- **301/302 都需要配 `Location` 响应头**告诉浏览器新地址；301 会被浏览器缓存/被搜索引擎更新，302 不缓存。
- 示例：`HTTP/1.1 301 Moved Permanently\r\nLocation: https://www.new-url.com\r\n`

### 6.4 实现要点（★★）
- 读文件返回网页时，注意用二进制模式一次性读入，按 `Content-Length` 返回（`GetFileContentHelper` 示例：`ios::binary`，`seekg` 到末尾得到大小，`resize` 后 `read`）。
- Web 根目录（`wwwroot`）与路径拼接；防止路径穿越是实际工程要考虑的（课件代码在 `lesson47/Util.hpp`、`Http.hpp`）。
- 课件实验：把返回状态码改成 404/403/504 观察浏览器效果。

### 6.5 HTTP 版本演进（★，拓展阅读，来自第 5 章附录）
- HTTP/0.9：只 GET，纯文本 HTML，无头。
- HTTP/1.0：引入 POST/HEAD、头信息、缓存、状态码、多字符集；每次 TCP 连接只能发一个请求。
- HTTP/1.1：持久连接、管道化、chunked 分块传输编码、Host 头。
- HTTP/2.0：多路复用、二进制帧、头部压缩、服务器推送。
- HTTP/3.0：基于 UDP 的 QUIC，减少握手、解决 TCP 队头阻塞。

> 注：HTTPS、Cookie/Session 的深入内容在 S16 加餐（`5-1`、`5-2`），不在 47–77 范围内；第 60–61 课主表标题含 cookie_session，课件第 5 章正文有 `Cookie` 头的介绍（用于实现会话功能）。

---

## 7. 第 6 章 传输层协议 UDP（62 课）

**课件**：`Linux课件2025/Linux 网络编程/6 传输层协议UDP.md`
**板书**：`20250507_tcp.png`

### 7.1 端口号再强调（★★）
- 传输层负责数据从发送端到接收端；端口号标识主机上的不同应用程序。
- 五元组 `{源IP, 源端口, 目的IP, 目的端口, 协议号}` 标识一个通信。
- 两组问题（面试可考）：
  1. 一个进程可以 bind 多个端口号吗？——**可以**。
  2. 一个端口号可以被多个进程 bind 吗？——**不可以**（同一时刻一个端口只能被一个进程占用）。
- 知名端口：SSH 22、FTP 21、Telnet 23、HTTP 80、HTTPS 443。

### 7.2 UDP 协议格式与特点（★★★）
- 首部 8 字节：16 位源端口、16 位目的端口、16 位 UDP 长度、16 位校验和。
- 16 位长度表示整个数据报（UDP 首部 + 数据）最大长度 → **单个 UDP 最多 64K（含首部）**。
- 校验和出错直接丢弃。
- 特点：
  - **无连接**：知道对端 IP 和端口就直接发，不需要建立连接；
  - **不可靠**：没有确认、没有重传，协议层不向应用层报错；
  - **面向数据报**：一次 sendto 发 100 字节，接收端就得一次 recvfrom 收 100 字节；不会拆分/合并。
- **UDP 缓冲区**：
  - 没有真正意义上的发送缓冲区（sendto 直接交内核转给网络层）；
  - 有接收缓冲区，但**不保证顺序与发送顺序一致**；缓冲区满，后到的被丢弃。
  - UDP socket **全双工**，既能读也能写。
- 应用层协议举例：NFS、TFTP、DHCP、BOOTP、DNS。
- 超过 64K 的数据要在应用层手动分包、接收端手动拼装。

---

## 8. 第 7 章 传输层协议 TCP（62–65 课）★★★ 重点中的重点

**课件**：`Linux课件2025/Linux 网络编程/7 传输层协议TCP.md`
**代码**：`lesson40/4. TcpEchoServer/`（配合理解）、`lesson41/NetCal/`
**板书**：`20250507_tcp.png`、`20250510_tcp2.png`、`20250513_滑动窗口.png`、`2025_05_15_tcp_done.png`

### 8.1 TCP 首部字段（★★★）
- 16 位源/目的端口号。
- 32 位序号、32 位确认号。
- 4 位 TCP 报头长度（doff）：单位是 32 位（4 字节），最大 `15 × 4 = 60` 字节。
- 6 位标志位：
  - URG：紧急指针有效；
  - **ACK**：确认号有效；
  - PSH：提示接收端立刻从缓冲区把数据读走；
  - **RST**：要求重新建立连接（复位报文段）；
  - **SYN**：请求建立连接（同步报文段）；
  - **FIN**：通知本端要关闭（结束报文段）。
- 16 位窗口大小；16 位校验和（端到端，包含 TCP 头和载荷，CRC 校验）；16 位紧急指针；40 字节选项（可选）。
- 内核来源：`include/linux/tcp.h`（课件附录列出 `struct tcphdr`）；CWR、ECE 用于 ECN 拥塞通知（了解）。

### 8.2 确认应答 ACK 与超时重传（★★★）
- 每个 ACK 带有确认序列号，告诉发送者**我已收到哪些数据、下次从哪里开始发**。
- 超时重传：发送后在特定时间内未收到 ACK 就重发；ACK 丢失也会导致重发，接收端要靠**序列号去重**。
- 超时时间确定：
  - 设太长影响重传效率，设太短会频繁重发；
  - Linux/BSD/Windows 以 **500ms 为一个单位**；
  - 重发一次没应答等 `2*500ms`，再等 `4*500ms`……**指数递增**；
  - 累计到一定次数，认为网络/对端异常，**强制关闭连接**。

### 8.3 连接管理：三次握手、四次挥手与状态机（★★★）
- 正常 TCP 经过**三次握手建立连接、四次挥手断开连接**。
- **服务端状态转化**：
  - CLOSED → LISTEN：调用 `listen` 后；
  - LISTEN → SYN_RCVD：收到 SYN，放入内核等待队列，发 SYN+ACK；
  - SYN_RCVD → ESTABLISHED：收到客户端 ACK；
  - ESTABLISHED → CLOSE_WAIT：收到客户端 FIN，回 ACK；
  - CLOSE_WAIT → LAST_ACK：服务器调用 `close`，发送 FIN；
  - LAST_ACK → CLOSED：收到对 FIN 的 ACK。
- **客户端状态转化**：
  - CLOSED → SYN_SENT：调用 `connect` 发 SYN；
  - SYN_SENT → ESTABLISHED：connect 成功；
  - ESTABLISHED → FIN_WAIT_1：主动调用 close，发 FIN；
  - FIN_WAIT_1 → FIN_WAIT_2：收到服务器对 FIN 的 ACK；
  - FIN_WAIT_2 → TIME_WAIT：收到服务器 FIN，回 ACK；
  - **TIME_WAIT → CLOSED：等待 2MSL（Max Segment Life）**。
- CLOSED 是假想起始点；CLOSING 状态课后调研；“半关闭”概念（男女朋友分手例子）理解一方不再发送但还能接收。
- 常见面试变体：**为什么是三次握手不是两次**（防止历史连接请求、确认双方收发能力）；**为什么四次挥手**（TCP 全双工，两个方向分别关闭，ACK 与 FIN 通常分开）。

### 8.4 TIME_WAIT 状态（★★★）
- 主动关闭连接的一方进入 TIME_WAIT，等待 **2MSL**。
- 现象：server 被 Ctrl-C 终止后马上重启，`bind` 失败（Address already in use）。
- 原因：主动关闭方在 TIME_WAIT 期间不能重新监听相同端口。
- **为什么是 2MSL**：
  1. MSL 是报文最大生存时间；TIME_WAIT 持续 2MSL 能保证两个方向上尚未被接收/迟到的报文都消失（避免旧进程的迟到数据被新进程误收）；
  2. 理论上保证最后一个 ACK 能可靠到达（若最后一个 ACK 丢失，对端会重发 FIN，本端还能再次确认）。
- MSL：RFC1122 规定 2 分钟，CentOS7/Ubuntu 默认 60s（课堂实测）。
- **解决方法**：
  - 服务器端使用 `setsockopt(fd, SOL_SOCKET, SO_REUSEADDR, ...)`（课件原文：允许创建端口号相同但 IP 不同的多个 socket 描述符），可解决 TIME_WAIT 导致 bind 失败；
  - 大量短连接时 TIME_WAIT 可能占满五元组，导致新连接无法建立。

### 8.5 CLOSE_WAIT 状态（★★★ 工程排查常问）
- 客户端关闭连接，服务器收到 FIN 进入 CLOSE_WAIT；服务器需要处理完数据后调用 `close` 才会发 FIN 进入 LAST_ACK。
- 代码 bug 演示：服务器 `recv` 返回 false 时，**忘写 `new_sock.Close()`**（代码里把 `close` 注释掉了），导致大量 CLOSE_WAIT。
- 结论：**服务器出现大量 CLOSE_WAIT = 服务器没有正确调用 `close`，四次挥手没有完成，属于本端程序 BUG**，检查代码是否漏关 socket。
- 对比：服务器出现大量 TIME_WAIT，通常是服务器主动关闭了大量连接（正常现象，但可能耗尽端口/五元组）；可以调整内核参数或使用长连接。
- 进程终止、机器重启：进程终止会释放 fd 并发送 FIN，与正常关闭类似；机器掉电/网线断开：对端收不到 FIN，若有写入会触发 RST；TCP 内置**保活定时器**会定期探测；应用层协议（HTTP 长连接、QQ）也会自己做心跳。

### 8.6 滑动窗口（★★★）
- 一收一发性能差；**窗口大小 = 无需等待确认应答就可以继续发送数据的最大值**。
- 发送前 4 段无需等 ACK；收到第一个 ACK 后窗口后移，继续发下一段。
- 内核需要**发送缓冲区**记录哪些数据还没被应答，只有确认过的数据才能从缓冲区删掉。
- 窗口越大，吞吐率越高。
- 丢包两种处理：
  - **ACK 丢了**：不要紧，后续 ACK 可以确认；
  - **数据包丢了**：发送端连续收到 3 次相同的 ACK（如 1001），触发**高速重发控制（快重传）**，重新发送 1001–2000；接收端收到后返回 7001（因为 2001–7000 已在接收缓冲区）。

### 8.7 流量控制（★★★）
- 接收端把可接收缓冲区剩余空间大小放在 TCP 首部的**窗口大小**字段，通过 ACK 通知发送端。
- 接收端缓冲区快满 → 通知更小窗口 → 发送端减速；缓冲区满 → 窗口置 0 → 发送方不发数据但**定期发送窗口探测数据段**，让接收端告诉窗口大小。
- 16 位窗口字段最大 65535；TCP 选项中有**窗口扩大因子 M**，实际窗口 = 窗口字段值左移 M 位。

### 8.8 拥塞控制（★★★）
- 引入**拥塞窗口**：
  - 发送开始拥塞窗口 = 1；
  - 每收到一个 ACK，拥塞窗口加 1（指数增长），这就是“**慢启动**”（初始慢、增长快）；
  - 每次发送时取 **min(拥塞窗口, 接收端反馈的窗口)** 作为实际发送窗口。
- 引入**慢启动阈值**：
  - 超过阈值后不再指数增长，而是**线性增长**（拥塞避免）；
  - 启动时阈值等于窗口最大值；
  - **每次超时重发，阈值变成原来一半，拥塞窗口置回 1**。
- 少量丢包 → 超时重传；大量丢包 → 认为网络拥塞。
- 归结：TCP 想尽快传输，又避免给网络造成太大压力——折中方案。

### 8.9 延迟应答与捎带应答（★★）
- **延迟应答**：接收端不立刻回 ACK，稍等再回（如 200ms），此时窗口可能已经变大（应用从缓冲区消费掉数据），返回的窗口更大 → 吞吐更高。
  - 限制：数量限制（每隔 N 个包应答一次，一般 N=2）、时间限制（超过最大延迟时间应答一次，一般 200ms）。
- **捎带应答**：客户端/服务器应用层也是“一发一收”时，ACK 可以搭在服务器的响应数据上一起回（如客户端 "How are you"、服务器 "Fine, thank you"）。

### 8.10 面向字节流与粘包（★★★）
- TCP 在内核有发送缓冲区和接收缓冲区；write 的数据先写入发送缓冲区，太长会拆成多个 TCP 包，太短会等合适时机再发；read 从接收缓冲区读。
- 收发次数不必一一匹配：写 100 字节可以一次 write，也可以 100 次 write；读可以一次 read 100 字节，也可以每次 1 字节。
- **粘包问题**（“八戒吃馒头”例子）：
  - “包”指**应用层数据包**；TCP 头没有 UDP 那样的“报文长度”字段，只有序号；
  - 传输层看是一个个报文按序号排队放缓冲区；应用层看到的是一串连续字节流，不知道边界；
  - **解决办法：明确两个包之间的边界**：
    1. 定长包：按固定大小读，如 `sizeof(Request)`；
    2. 变长包：包头加一个**包总长度**字段；
    3. 变长包：包与包之间使用**明确分隔符**（保证不与正文冲突）。
  - UDP 没有粘包问题：UDP 报文长度仍在且逐个交付，应用层要么收到完整 UDP 报文，要么不收。

### 8.11 TCP 为什么复杂（★★★ 总结题）
- 目标：保证**可靠性** + 尽可能**提高性能**。
- 可靠性：校验和、序列号（按序到达）、确认应答、超时重发、连接管理、流量控制、拥塞控制。
- 高性能：滑动窗口、快速重传、延迟应答、捎带应答。
- 其他：定时器（超时重传、保活、TIME_WAIT 定时器等）。

### 8.12 基于 TCP 的应用层协议与 TCP/UDP 对比（★★）
- 基于 TCP：HTTP、HTTPS、SSH、Telnet、FTP、SMTP 及自定义协议。
- TCP 用于可靠性要求高的场景（文件传输、重要状态更新）；UDP 用于高速/实时（早期 QQ、视频、广播）。
- 没有绝对优劣，按需求场景选择。

### 8.13 用 UDP 实现可靠传输（★★ 经典面试题）
- 参考 TCP 可靠性机制在**应用层**实现：
  - 引入序列号，保证数据顺序；
  - 引入确认应答，确保对端收到；
  - 引入超时重传，隔一段时间没有应答就重发；
  - （可扩展：滑动窗口、流量控制、拥塞控制、校验和等）。

---

## 9. 第 8 章 网络层（66–67 课）

**课件**：`Linux课件2025/Linux 网络编程/8 网络层.md`
**板书**：`20250518_IP.png`、`20250520_IP.png`

### 9.1 基本概念（★★）
- 网络层作用：在复杂网络环境中确定一条合适路径。
- 主机：配有 IP 地址并参与路由控制；路由器：配有 IP 地址且能进行路由控制；节点 = 主机 + 路由器。
- 路由表可用 `route` 命令查看。

### 9.2 IP 协议头（★★）
- 4 位版本号（IPv4=4）。
- 4 位头部长度：单位 32bit（4 字节），最大 15 → **IP 头最大 60 字节**。
- 8 位服务类型 TOS（最小延时/最大吞吐/最高可靠性/最小成本，只能选一）。
- 16 位总长度：IP 数据报总字节数。
- 16 位标识（id）：同一报文分片后每个分片的 id 相同。
- 3 位标志：第 1 位保留；第 2 位 DF（置 1 禁止分片，超过 MTU 就丢弃）；第 3 位 MF（更多分片，最后一个分片为 0，其余为 1）。
- 13 位片偏移：以 8 字节为单位，实际偏移字节数 = 该值 × 8；因此除最后一个分片外，其他分片长度必须是 8 的整数倍。
- 8 位 TTL：最大跳数，一般 64，每过一个路由器减 1，减到 0 丢弃，防止路由环路。
- 8 位协议：上层协议类型（TCP/UDP/ICMP 等）。
- 16 位头部校验和（只校验头部）。
- 32 位源 IP、32 位目的 IP；选项字段最多 40 字节。

### 9.3 网段划分与 CIDR（★★★）
- 网络号：保证相互连接的两个网段不同；主机号：同一网段内主机网络号相同、主机号不同。
- 传统分类 A/B/C/D/E：
  - A `0.0.0.0`–`127.255.255.255`
  - B `128.0.0.0`–`191.255.255.255`
  - C `192.0.0.0`–`223.255.255.255`
  - D `224.0.0.0`–`239.255.255.255`
  - E `240.0.0.0`–`247.255.255.255`
- 分类不够用 → **CIDR（无类别域间路由）**：引入 32 位子网掩码区分网络号和主机号；IP 与掩码**按位与**得网络号；与 IP 属于 A/B/C 类无关；主机号全 0 到全 1 就是子网地址范围。
- 特殊 IP：
  - 主机号全 0：网络号，代表这个局域网；
  - 主机号全 1：广播地址，给同一链路所有主机发数据；
  - `127.*`：本机环回测试，通常是 `127.0.0.1`。
- 私有 IP（RFC1918 规定）：
  - `10.*`（前 8 位网络号，约 1677 万地址）
  - `172.16.*`–`172.31.*`（前 12 位网络号，约 104 万地址）
  - `192.168.*`（前 16 位网络号，约 6.5 万地址）
  - 其余为全局 IP/公网 IP。
- IPv4 地址不足的解决：**动态分配 IP（DHCP）**、**NAT 技术**、**IPv6**（16 字节 128 位，与 IPv4 不兼容）。
- 路由器：LAN 口 IP 与 WAN 口 IP；不同路由器子网 IP 可重复（如都 192.168.1.1），子网内主机 IP 不可重复；最外层运营商路由器 WAN 口是公网 IP；子网主机访问外网时路由器把 IP 首部源地址替换为 WAN 口 IP，逐级替换成为公网 IP，这就是 NAT。

### 9.4 路由（★★）
- 路由是逐跳（Hop by Hop）问路过程；一跳 = 数据链路层的一个区间（源 MAC 到目的 MAC 的帧传输区间）。
- 路由器查看目的 IP，查路由表决定直接发给目标主机还是下一个路由器。
- 路由表字段：Destination（目的网络）、Genmask（子网掩码）、Gateway（下一跳）、Iface（发送接口）、Flags（U 有效、G 表示下一跳是路由器；没有 G 表示与本机接口直连）。
- 缺省路由（最后一行）：前面都不匹配时按默认下一跳转发。
- 路由表生成：手动维护（静态路由）或算法自动生成（动态路由：距离向量算法、LS 算法、Dijkstra 等，课后调研）。

---

## 10. 第 9 章 数据链路层（68–70 课）

**课件**：`Linux课件2025/Linux 网络编程/9 数据链路层.md`
**板书**：`20250522_ip分片.png`、`20250524_mac帧.png`

### 10.1 以太网与 MAC（★★）
- 数据链路层用于两个设备（同一种数据链路节点）之间传递数据。
- 以太网不是具体网络，而是一种技术标准，包含数据链路层和部分物理层内容（拓扑、访问控制、传输速率）。
- 以太网帧格式：源 MAC + 目的 MAC + 类型（IP/ARP/RARP）+ 数据 + CRC；MAC 地址 48 位 6 字节，网卡出厂固化。
- **IP 与 MAC**：IP 描述路途总体的起点和终点；MAC 描述每一段区间的起点和终点。

### 10.2 MTU 与 IP 分片（★★★）
- 以太网帧数据长度最小 46 字节、最大 **1500 字节**；最大值 1500 称为 **MTU（最大传输单元）**；ARP 包不够 46 字节要填充。
- 不同链路类型 MTU 不同；IP 数据包大于 MTU 时要**分片**：
  - 每个分片 IP 头 16 位标识 id 相同；
  - 标志字段第 2 位为 0（允许分片），第 3 位表示是否最后一片；
  - 到达对端按偏移顺序重组；任一分片丢失，重组失败，**IP 层不负责重传**。
- 对 UDP 的影响：UDP 载荷 > `1500 - 20(IP首部) - 8(UDP首部) = 1472` 会在网络层分片；分片越多，丢失概率越大。
- 对 TCP 的影响：TCP 单个报文最大消息长度称为 **MSS**；建立连接时双方在 SYN 中写入自己支持的 MSS（TCP 头部选项 kind=2），取较小值作为最终 MSS；理想 MSS 是 IP 不分片的最大长度，受 MTU 限制。
- `ifconfig` 可查看 IP、MAC、MTU。

### 10.3 ARP 协议（★★）
- ARP 不是单纯的数据链路层协议，介于数据链路层和网络层之间。
- 原因：通信时只知道对方 IP，不知道对方 MAC；网卡收到帧若硬件地址与本机不符会直接丢弃，所以必须获得对方 MAC。
- 过程：
  - 源主机发 **ARP 请求**（“IP 是 192.168.0.1 的主机的硬件地址是多少”），**广播**到本地网段（目的 MAC = `FF:FF:FF:FF:FF:FF`）；
  - 目标主机发现 IP 相符，回 **ARP 应答**，填上自己的 MAC；
  - 每台主机维护 **ARP 缓存表**（`arp -a` 查看），表项约 **20 分钟**过期；过期后再发 ARP 请求。
- ARP 报文格式：硬件类型（1=以太网）、协议类型（0x0800=IP）、硬件地址长度（6）、协议地址长度（4）、op（1 请求/2 应答）等。
- 思考题：为什么要缓存表、为什么要有过期时间（IP/MAC 映射可能变化）。

---

## 11. 第 10 章 NAT、代理服务、内网穿透（70–71 课）

**课件**：`Linux课件2025/Linux 网络编程/10 NAT、代理服务、内网穿透.md`
**板书**：课堂现场画图（可参考 `20250607_结课.png`）

### 11.1 NAT 与 NAPT（★★）
- NAT：私有 IP 与全局 IP 相互转换；全局 IP 唯一，私有 IP 可在不同局域网重复。
- 过程：NAT 路由器把源地址 `10.0.0.10` 替换为全局 IP；收到外部数据时把目标 IP 替换回 `10.0.0.10`；内部维护自动生成的地址转换表。
- 多台内网主机访问同一外网服务器时，仅靠 IP 无法区分 → **NAPT 用 IP + port 建立关联关系**（自动维护，TCP 建立连接时生成表项，断开后删除）。
- NAT 的限制：
  - 无法从 NAT 外部向内部服务器主动建立连接（内网穿透要解决的问题）；
  - 转换表生成/销毁有额外开销；
  - NAT 设备异常时即使有热备，所有 TCP 连接也会断开。

### 11.2 正向代理与反向代理（★★）
- **正向代理**：位于客户端和目标服务器之间，**代表客户端**向目标服务器发请求，再转发响应；可隐藏客户端身份、缓存、内容过滤、访问控制、负载均衡。例：翻墙、企业上网管理。
- **反向代理**：位于 Web 服务器前面，**代表服务器**接收客户端请求并转发给后端服务器；客户端不知道实际后端是谁；可做负载均衡、安全保护（隐藏后端 IP）、缓存加速、动静分离；**CDN 采用反向代理原理**。
- “代购尿不湿”例子：表姐替“我”去超市买 = 正向代理；表姐囤货在家直接发货 = 反向代理。
- **NAT vs 代理**：
  - 应用：NAT 是网络基础设备，解决 IP 不足；代理更贴近具体应用（翻墙、加速器）。
  - 实现层次：NAT 工作在网络层，直接替换 IP；代理往往工作在应用层。
  - 使用范围：NAT 一般在局域网出口部署；代理可在局域网/广域网。
  - 部署：NAT 集成在防火墙/路由器硬件；代理是软件程序，部署在服务器上。
- 代理分正向与反向：正向代理用于请求转发（如绕过反爬），反向代理往往作为缓存。

### 11.3 内网穿透与内网打洞（★）
- 课件为“现场画图解释原理”，无文字细节；核心矛盾：NAT 外的机器无法主动连内网机器，需要借助公网服务器中转或打洞建立连接。
- 加餐 `10-2 加餐 - 手动部署并测试内网穿透` 有实操（不在 47–77 范围）。

### 11.4 本章末尾的课程总结清单（★★ 复习提纲）
- 数据链路层：作用、以太网、帧格式、MAC、ARP、MTU。
- 网络层：作用、IP 与 MAC 区别、IP 协议格式、网段划分（CIDR）、IPv4 不足的解决、私有/公网 IP、路由过程、IP 分包、ICMP、NAT。
- 传输层：端口号、UDP 特点、TCP 可靠性与状态转化、连接管理、确认应答、超时重传、滑动窗口、流量控制、拥塞控制、延迟应答、捎带应答、面向字节流与粘包、UDP 实现可靠、MTU 对 UDP/TCP 的影响。
- 应用层：自定义协议设计、HTTP、DNS 原理与工作流程。

---

## 12. 第 11 章 五种 IO 模型与非阻塞 IO（72 课）

**课件**：`Linux课件2025/Linux 网络编程/11 五种IO模型与非阻塞IO.md`
**代码**：`lesson48/1.test/testNonBlock.cc`

### 12.1 五种 IO 模型（★★★，“钓鱼”例子）
1. **阻塞 IO**：内核数据准备好前，系统调用一直等待；所有套接字默认阻塞。
2. **非阻塞 IO**：内核数据没准备好时系统调用直接返回，并返回 `EWOULDBLOCK` 错误码；需要应用**轮询**反复尝试，浪费 CPU，只在特定场景用。
3. **信号驱动 IO**：内核数据准备好时用 `SIGIO` 信号通知应用进行 IO。
4. **IO 多路转接（I/O 多路复用）**：**同时等待多个文件描述符的就绪状态**（核心区别）。
5. **异步 IO**：由内核在**数据拷贝完成时**通知应用程序（信号驱动只告诉应用何时可以开始拷贝）。

- 任何 IO 都包含两步：**等待** + **拷贝**；等待时间往往远大于拷贝时间；让 IO 更高效的核心是**减少等待**。

### 12.2 同步/异步 与 阻塞/非阻塞（★★★）
- 同步通信 vs 异步通信（关注**消息通信机制**）：
  - 同步：发出调用后没得到结果前调用不返回，由调用者主动等待结果；
  - 异步：调用发出后立即返回，结果通过状态、通知或回调函数告知调用者。
  - 注意：这里的“同步”与线程/进程同步互斥不是一回事。
- 阻塞 vs 非阻塞（关注程序**等待调用结果时的状态**）：
  - 阻塞调用：结果返回前当前线程被挂起；
  - 非阻塞调用：不能立刻得到结果时调用不会阻塞当前线程。
- “妖怪蒸唐僧”例子帮助理解四者关系。

### 12.3 非阻塞 IO 实现（★★）
- 默认 fd 都是阻塞的；用 `fcntl` 获取/设置文件状态标记：
  ```c
  int fl = fcntl(fd, F_GETFL);
  fcntl(fd, F_SETFL, fl | O_NONBLOCK);
  ```
- `fcntl` 的其他 cmd：F_DUPFD、F_GETFD/F_SETFD、F_GETOWN/F_SETOWN、F_GETLK/F_SETLK/F_SETLKW（此处只用 F_GETFL/F_SETFL）。
- 轮询读取标准输入：非阻塞读，数据未就绪返回 EAGAIN/EWOULDBLOCK，需循环重试。

---

## 13. 第 12 章 多路转接 select（72–73 课）

**课件**：`Linux课件2025/Linux 网络编程/12 多路转接select.md`
**代码**：`lesson48/2.SelectServer/SelectServer.hpp`、`lesson49/2.SelectServer/SelectServer.hpp`、`lesson48/1.test/testselect.cc`
**板书**：`20250527_select.png`

### 13.1 select API（★★★）
```c
int select(int nfds, fd_set *readfds, fd_set *writefds, fd_set *exceptfds, struct timeval *timeout);
```
- `nfds`：需要监视的**最大文件描述符值 + 1**。
- `readfds` / `writefds` / `exceptfds`：需要检测可读/可写/异常的描述符集合。
- `timeout` 取值：
  - `NULL`：一直阻塞，直到有描述符事件；
  - `0`：只检测状态，立即返回；
  - 特定时间：超时返回。
- 返回值：>0 状态改变的描述符个数；0 超时；-1 出错（EBADF、EINTR、EINVAL、ENOMEM）。

### 13.2 fd_set 与 timeval（★★★）
- `fd_set` 本质是**位图（整数数组）**，每一位对应一个 fd。
- 配套宏：`FD_ZERO`、`FD_SET`、`FD_CLR`、`FD_ISSET`。
- 执行过程示例（1 字节 = 8 个 fd）：`FD_ZERO` → 设 fd=5 → 设 fd=1,2 → `select(6,&set,0,0,0)` → fd=1,2 就绪时返回，set 变为 `0000,0011`，**没有事件发生的 fd=5 被清空**。
- 因此：每次调用 select 都要**重新设置** fd 集合；通常要额外用数组保存所有关心的 fd，select 返回后用 `FD_ISSET` 判断。

### 13.3 就绪条件（★★）
- **读就绪**：
  - socket 接收缓冲区字节数 ≥ 低水位标记 `SO_RCVLOWAT`，可无阻塞读且返回值 >0；
  - TCP 对端关闭连接（读到返回 0）；
  - 监听 socket 上有新连接请求；
  - socket 上有未处理的错误。
- **写就绪**：
  - 发送缓冲区可用字节数 ≥ `SO_SNDLOWAT`；
  - socket 写操作被关闭（close/shutdown，写会触发 SIGPIPE）；
  - 非阻塞 connect 连接成功或失败之后；
  - socket 上有未读取的错误。
- **异常就绪**：收到带外数据（与 TCP 紧急指针相关）。

### 13.4 select 的缺点（★★★ 必答）
- 每次调用都要手动设置 fd 集合，接口使用不便；
- 每次调用都要把 fd 集合从**用户态拷贝到内核态**，fd 多时开销大；
- 内核遍历所有传入 fd，fd 多时开销大；
- 可监控的 fd 数量受 `sizeof(fd_set)` 限制（课堂上 `sizeof(fd_set)=512`，最多 `512*8=4096` 个 fd）。

### 13.5 select 实现字典服务器（★★）
- `TcpSelectServer` 类替换原先 server 对象即可，客户端无需改动（`lesson48/2.SelectServer/`）。
- 注意：select 返回后要遍历数组判断哪个 fd 就绪；监听 fd 就绪要 accept 新连接并加入集合。

---

## 14. 第 13 章 多路转接 epoll（含 poll，73–75 课）★★★ 面试最重点

**课件**：`Linux课件2025/Linux 网络编程/13 多路转接epoll.md`
**代码**：`lesson49/3.poll/PollServer.hpp`、`lesson50/3.poll/`、`lesson50/4.EpollServer/EpollServer.hpp`、`lesson50/1.test/testNonBlock.cc`
**板书**：`20250529_poll.png`、`20250603_epoll.png`、`20250605_Reactor开始.png`

### 14.1 poll（★★★ 与 select 对比常考）
```c
int poll(struct pollfd *fds, nfds_t nfds, int timeout);
struct pollfd { int fd; short events; short revents; };
```
- `fds` 为 pollfd 数组；`nfds` 数组长度；`timeout` 单位毫秒。
- 返回值：<0 出错；0 超时；>0 就绪 fd 数量。
- 相比 select：
  - 用 `pollfd` 数组代替三个位图，包含要监听的 event 和发生的 revents，**接口更方便**；
  - **没有最大数量限制**（但数量过大性能仍下降）；
  - 返回后仍需**轮询 pollfd 数组**获取就绪 fd；
  - 每次调用仍要把大量 pollfd **从用户态拷贝到内核**；
  - 大量连接中同时就绪很少时，**效率随 fd 数量线性下降**。

### 14.2 epoll 三个核心 API（★★★）
```c
int epoll_create(int size);   // 创建 epoll 句柄（Linux 2.6.8 后 size 被忽略），用完 close
int epoll_ctl(int epfd, int op, int fd, struct epoll_event *event);
int epoll_wait(int epfd, struct epoll_event *events, int maxevents, int timeout);
```
- `epoll_ctl` 的 op：`EPOLL_CTL_ADD`（注册新 fd）、`EPOLL_CTL_MOD`（修改监听事件）、`EPOLL_CTL_DEL`（删除 fd）。
- 事件宏：
  - `EPOLLIN`：可读（含对端 socket 正常关闭）；
  - `EPOLLOUT`：可写；
  - `EPOLLPRI`：紧急数据可读（带外数据）；
  - `EPOLLERR`：fd 发生错误；
  - `EPOLLHUP`：fd 被挂断；
  - `EPOLLET`：边缘触发（Edge Triggered），相对于水平触发（Level Triggered）；
  - `EPOLLONESHOT`：只监听一次事件，之后要重新加入。
- `epoll_wait`：`events` 是用户分配的 `epoll_event` 数组；`maxevents` 不能大于创建时的 size；`timeout` 毫秒（0 立刻返回，-1 永久阻塞）；返回值是就绪 fd 数，0 超时，<0 出错。

### 14.3 epoll 内核原理（★★★）
- 调用 `epoll_create` 时内核创建 `struct eventpoll`：
  - `struct rb_root rbr`：**红黑树**根，存放所有添加到 epoll 中需要监控的事件；
  - `struct list_head rdlist`：**双向链表**，存放将要通过 epoll_wait 返回给用户的就绪事件。
- 每个监控事件是一个 `struct epitem`：红黑树节点 `rbn`、双向链表节点 `rdllink`、`epoll_filefd ffd`、所属 `eventpoll *ep`、`epoll_event event`。
- 添加到 epoll 的事件会与设备驱动建立**回调关系**；事件发生时内核回调 `ep_poll_callback`，把事件加入 `rdlist`。
- `epoll_wait` 只需检查 `rdlist` 是否为空；非空就把事件拷贝到用户态并返回数量，**时间复杂度 O(1)**。
- 红黑树插入时间效率 O(log n)，能高效识别重复添加的事件。

### 14.4 epoll 使用三部曲（★★★）
1. `epoll_create` 创建 epoll 句柄；
2. `epoll_ctl` 注册要监控的 fd 和事件；
3. `epoll_wait` 等待 fd 就绪。

### 14.5 epoll 的优点（★★★ 必答）
- **接口使用方便**：拆成三个函数反而更方便，不需要每次循环重设 fd，输入输出参数分离。
- **数据拷贝轻量**：只在合适的时候通过 `epoll_ctl` 把 fd 注册到内核一次，不必每次循环拷贝（select/poll 每次循环都拷贝）。
- **事件回调机制**：不遍历，用回调把就绪 fd 加入就绪队列，epoll_wait 直接访问就绪队列，**O(1)**。
- **没有数量限制**：fd 数目无上限。

**纠偏（★★）**：网上说 epoll 使用“内存映射机制 mmap 避免拷贝”是**不准确的**——`epoll_event` 是用户空间分配的内存，内核仍需把数据拷贝到用户空间。

### 14.6 select / poll / epoll 对比（★★★ 面试必背）

| 维度 | select | poll | epoll |
|---|---|---|---|
| 数据结构 | fd_set 位图（3 个集合） | pollfd 数组 | 红黑树 + 就绪链表 |
| 最大 fd 数 | 受 FD_SETSIZE 限制（课堂 4096） | 无限制 | 无限制 |
| 每次调用是否重设 | 要重新设置 fd 集合 | 要重新设置 events | 只用 epoll_ctl 注册一次 |
| 用户态→内核态拷贝 | 每次都拷贝 | 每次都拷贝 | epoll_ctl 时拷贝一次 |
| 内核查找就绪 fd | 遍历所有 fd | 遍历所有 fd | 回调加入就绪队列，O(1) |
| 返回后处理 | 遍历数组 + FD_ISSET | 遍历 revents | 直接读返回的事件数组 |
| 效率随 fd 数 | 线性下降 | 线性下降 | 基本不受 fd 总数影响 |
| 触发模式 | 只有 LT | 只有 LT | 支持 LT 和 ET |

### 14.7 LT 与 ET 模式（★★★ 必问）
- 例子：epoll 监控的 TCP socket 另一端写入 2KB，epoll_wait 返回就绪，read 只读 1KB，缓冲区还剩 1KB。
- **LT（水平触发）**：只要缓冲区还有数据，下次 epoll_wait 仍立刻返回并通知读就绪，直到缓冲区数据都被处理完；**支持阻塞和非阻塞读写**。
- **ET（边缘触发）**：事件就绪后**只有一次处理机会**；只读 1KB 后，下次 epoll_wait 不会再返回；必须一次处理完；**只支持非阻塞读写**（工程要求）。
- ET 性能更高（epoll_wait 返回次数少），Nginx 默认使用 ET；但代码更复杂。LT 如果每次就绪都立刻处理完，性能也一样。
- **ET 为什么必须配非阻塞**：
  - 阻塞 read 一次不一定读完（可能被信号打断），剩余数据在缓冲区；
  - ET 不会再通知，客户端没收到响应就不会发下一个请求，导致死锁/数据滞留；
  - 所以需要**非阻塞轮询**读缓冲区，确保读到 EAGAIN 才停。
  - 非阻塞读/写接口见 `lesson50/1.test/testNonBlock.cc` 和课件 13 章 `RecvNoBlock`/`SendNoBlock`。
- `listen_sock` 设为 ET 时，需要用非阻塞方式循环 accept，否则大量客户端同时连接时只能 accept 一次。

### 14.8 epoll 适用场景（★★）
- 多连接且只有一部分连接活跃：适合 epoll（如处理上万客户端的入口服务器）。
- 服务器之间只有少数连接：epoll 不一定合适，select/poll 也可以，按场景选择。
- 惊群问题：面试可能问，课件建议课后查资料（解决方案：EPOLLEXCLUSIVE、SO_REUSEPORT 等，了解即可）。

### 14.9 课件 epoll 示例
- `Epoll` 封装：`Add`/`Del`/`Wait`；`Wait` 中 `for (int i = 0; i < nfds; ++i)` 注意只循环到返回的 nfds，不能多循环。
- `TcpEpollServer` 流程：创建 socket → bind → listen → `epoll.Add(listen_sock)` → 事件循环 `epoll.Wait` → 监听 fd 就绪则 `accept` 并 `epoll.Add(new_sock)`；普通 fd 就绪则 `Recv`，失败先 `epoll.Del` 再 `Close`。
- 代码位置：`lesson50/4.EpollServer/EpollServer.hpp`。

---

## 15. 第 14 章 Reactor 反应堆模式（76–77 课）

**课件**：`Linux课件2025/Linux 网络编程/14 Reactor反应堆模式.md`（以代码为主）
**代码**：`lesson51/`、`lesson52/`（`Reactor.hpp`、`Channel.hpp`、`Connection.hpp`、`Epoller.hpp`、`Listener.hpp`、`Socket.hpp`、`NetCal.hpp`、`Protocol.hpp`、`TcpServer.hpp`）
**板书**：`20250605_Reactor开始.png`、`20250607_结课.png`
**参考代码仓库（课件给出）**：`https://gitee.com/whb-helloworld/linux-plus-meal/tree/master/reactor`

### 15.1 Reactor 是什么（★★）
- **Reactor（反应堆）**：事件驱动模型，通过事件循环（Event Loop）监听并处理各种事件（网络请求、定时器事件等），实现高效并发处理，不需为每个连接创建一个线程/进程。
- **One Thread One Loop**：每个线程运行一个独立的事件循环（Event Loop），负责监听事件并触发回调函数；单线程模型避免了多线程复杂同步问题，同时利用 I/O 多路复用（epoll/select/poll）。
- 单 Reactor 写完后再扩展多线程/多进程（OTOL）比较容易：
  - 多进程：每个进程管理自己的连接和 fd，彼此不重复；每个 Reactor 自己处理自己 sockfd 的完整生命周期，不涉及跨 IO 穿插；
  - 多线程共享 fd：可让 master 线程 accept 新连接 fd，通过**管道**（4 字节读写）传给子进程/线程，各自加入 Reactor；
  - 事件驱动必须基于 fd，这就是用管道的原因。

### 15.2 eventfd（★★ 了解）
- 用于进程间/线程间事件通知的 fd，可与 epoll/poll/select 结合。
- 内核维护 64 位计数器：`write` 增加、`read` 减少。
- 特点：低开销、支持多路复用、读写原子性、高效（比管道少拷贝）。
- 注意事项：仅用于事件通知，不传递具体消息；建议 `EFD_NONBLOCK`；`EFD_CLOEXEC` 防止 exec 继承；`EFD_SEMAPHORE` 为信号量语义（每次读减 1），不加则读取时计数器清零；用完关闭 fd。

### 15.3 代码结构（与老师代码对应）
- `Connection`：基类，封装 fd + 缓冲区 + 关心的事件 + `Recver()`/`Sender()`/`Excepter()`/`GetSockFd()` + 回调 handler。
- `Channel`：普通 socket fd 的封装，`Recver` 中非阻塞循环 recv，读入 `_inbuffer`，并处理 EAGAIN/EWOULDBLOCK、n==0 对端关闭。
- `Listener`：监听 socket，`Recver()` 中循环 accept（ET + 非阻塞），把新 fd 创建为 `Channel` 并加入 Reactor。
- `Epoller`：封装 `epoll_create`/`epoll_ctl`/`epoll_wait`（`AddEvent`/`DelEvent`/`ModEvent`/`WaitEvents`）。
- `Reactor`：持有 `Epoller` 和连接表 `_connections`，`LoopOnce` → `Dispatcher` 事件派发器，把就绪事件分发给对应 Connection 的 `Recver`/`Sender`/`Excepter`。
- `Protocol` / `NetCal`：协议序列化反序列化与业务计算（复用第 4 章协议）。

### 15.4 并发模型演进总结（★★★ 面试可讲成“项目演进”）
- V1 单连接（阻塞）
- V2 多进程（fork 两次 / 孤儿进程）
- V3 多线程
- V4 线程池
- select → poll → epoll（LT/ET）
- Reactor 单线程事件循环 → 多 Reactor（One Thread One Loop / 多进程）

---

## 16. 与本阶段学习目标的衔接建议

> 当前进度：已确认学完到第 43 课（线程同步）；第 44–46 课（信号量、日志与线程池）尚未学习；47–77 全部未学习。目标：**2027 年 1 月上旬开始投递实习**。

1. **先补 44–46 课再进入网络**：V4 线程池版本、Reactor 里的线程池都会用到信号量/日志/线程池，不补会卡住。
2. **面试最高频优先学**：第 7 章（TCP，对应 62–65 课）→ 第 13 章（epoll，73–75 课）→ 第 11–12 章（IO 模型/select，72–73 课）→ 第 5 章（HTTP，58–61 课）→ 第 3 章（TCP Socket，52–53 课）→ 第 14 章（Reactor，76–77 课）。
3. **代码必须自己敲一遍**：`lesson40/4. TcpEchoServer`（单连接→多线程→线程池）、`lesson42/NetCal`（协议序列化）、`lesson50/4.EpollServer`（epoll）、`lesson52`（Reactor）。面试讲项目时，“从阻塞多线程演进到 epoll/Reactor”的叙事是最值钱的。
4. **每个高频题要能“一句话讲给别人听”**：用第 1 节的 Top 15 做自测，能合上文档讲出机制和关键参数（如 2MSL、backlog、EPOLLET、ET 非阻塞原因）。
5. **课件阅读方式**：每章 `.md` 已从 PDF 提取文字，图（分片、滑动窗口、状态机）看同名 `.pdf`；板书截图是课堂现场推导的补充，尤其是 `20250513_滑动窗口.png`、`20250518_IP.png`、`20250603_epoll.png`、`20250605_Reactor开始.png`。
6. **不在 47–77 范围内的内容**：HTTPS、DNS/ICMP、ARP 细节加餐、tcpdump 抓包与全连接队列、内网穿透实操、poll 代码改写等都在 S16 加餐（`Linux 网络编程/` 下对应 `2-1`、`3-2`、`4-1`、`5-1`、`5-2`、`7-1`、`8-1`、`9-1`、`10-1`、`10-2`、`12-1` 文件），本次未纳入，后续投递前可按需补 HTTPS 和 tcpdump。
7. **资料缺口说明**：
   - 主表课次标题与课件章节的对应关系是按标题关键词推断的，未逐课核对视频与章节的精确对应；
   - 第 8、9、10 章没有对应的老师代码目录（网络层/链路层/NAT 以课件为主）；
   - 课件 `.md` 由 PDF 自动提取，个别公式/表格/箭头有缺字，关键处已交叉核对 `.pdf` 文件名与课件上下文，无法完全确定的数据未写入本文；
   - 第 14 章课件以代码为主，本文只提炼了核心结构与文件位置，细节需直接看 `lesson52` 源码。

---

## 17. 自测题（面试模拟，按高频顺序）

1. 说说 TCP 三次握手和四次挥手，画出状态迁移；为什么 TIME_WAIT 要等 2MSL？
2. 服务器大量 CLOSE_WAIT 是什么原因？怎么排查和修复？
3. TCP 怎么保证可靠传输？举出至少 5 个机制。
4. 滑动窗口、流量控制、拥塞控制分别解决什么问题？快重传什么时候触发？
5. select、poll、epoll 有什么区别？epoll 为什么高效？红黑树和就绪链表各存什么？
6. LT 和 ET 的区别？ET 模式下为什么必须用非阻塞 IO？
7. 五种 IO 模型是什么？同步/异步、阻塞/非阻塞怎么区分？
8. TCP 粘包是怎么产生的？如何解决？UDP 为什么没有？
9. HTTP 请求和响应报文格式？GET 和 POST 区别？301/302 区别？HTTP/1.1 长连接怎么保持？
10. 描述一次从浏览器输入 URL 到页面显示的完整流程（结合 IP、DNS 加餐、TCP、HTTP 本章知识）。
11. MTU、MSS、IP 分片三者的关系？UDP 载荷超过多少会分片？
12. NAT、NAPT 的原理？正向代理和反向代理有什么区别？
13. 如何用 UDP 实现可靠传输？
14. Reactor 模型是什么？One Thread One Loop 怎么运作？
15. 你的服务器如何从单连接演进到高并发？每一步的瓶颈和解决方式说一遍。
