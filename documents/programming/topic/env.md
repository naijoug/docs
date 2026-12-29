---
title: 可复现的开发环境
icon: hashtag

index: true

---

一段代码在本机能运行，换到另一个终端却找不到依赖。先记录实际启动了哪个程序，再对照运行目录、依赖清单和配置来源。

<!-- more -->

## 四层检查

| 层次 | 要记录什么 | 能排除的误判 |
| --- | --- | --- |
| 可执行文件 | 实际路径、版本、CPU 架构 | 同名命令指向不同安装 |
| 工作目录 | 启动位置、入口文件、包根目录 | 相对路径和模块搜索起点不同 |
| 依赖 | 清单、锁文件、安装方式 | 多个项目共享环境导致版本漂移 |
| 运行配置 | 所需变量名、默认值、配置加载顺序 | 编辑器与终端没有获得同一份配置 |

在 macOS 或 Linux 的项目终端中用下面的只读命令确认 Python 和 Node 的解析结果。按项目需要选用，分享输出时隐去个人目录和敏感信息。

```bash
pwd
command -v python3
python3 -c 'import sys; print(sys.executable, sys.version.split()[0])'
command -v node
node -p 'process.execPath + " " + process.version'
```

## 复现一次导入失败

用 [Python 模块练习](../lang/python/basic/0x03.module.md)建立 inbox 包。在包的父目录执行 `python3 -m inbox.report`，再进入 inbox 目录执行相同命令。若没有其他搜索路径或已安装的同名包，第二次将找不到顶层 inbox。

排查时先恢复相同工作目录。再检查当前解释器是否属于项目虚拟环境，以及安装工具和执行程序是否对应同一解释器。对于 Node 项目，从声明依赖和锁文件的目录运行仓库脚本。版本管理器能帮助选择运行时，不能替代依赖锁定。

## 最小交接记录

写清操作系统、运行时版本、相对于仓库根目录的运行位置、准备命令、最小输入、预期和实际输出。只写配置变量名与示例值，不要直接复制完整环境变量。

**自测**　两个终端打印的版本号相同，能否排除环境问题？继续比较可执行路径、包路径与工作目录。版本号相同的解释器仍然可以使用不同的依赖集合。

## reference

- [VMR](https://github.com/gvcgo/version-manager) 👉🏻 [🐙](https://vdocs.vmr.us.kg/)
    > 🔥 A general version manager for 70+ SDKs with TUI inspired by lazygit. No need to remember any commands. Less bugs.
