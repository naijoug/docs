---
title: 音视频采样、码率与播放缓冲
icon: hashtag

index: true

---

一段十分钟的会议录音，录制时接近 58 MB，上传后只剩几 MB。要解释差距，先算每秒有多少原始样本，再看编码后每秒需要传多少比特。

<!-- more -->

## 从样本算起

假设录制单声道、48 kHz、每个样本 16 位的未压缩 PCM。以下大小按十进制计算，不含封装开销。

| 表示 | 计算 | 十分钟大小 |
| --- | --- | --- |
| 单声道 PCM | 48,000 × 16 × 600 ÷ 8 | 57.6 MB |
| 双声道 PCM | 单声道数据量乘 2 | 115.2 MB |
| 平均 64 kbit/s 的编码音频 | 64,000 × 600 ÷ 8 | 4.8 MB |
| 再加平均 2 Mbit/s 的视频轨 | 2,064,000 × 600 ÷ 8 | 154.8 MB |

采样率描述每秒采集多少次，位深描述每个样本用多少位。编码码率受内容、编码方式和质量目标影响。可变码率文件的平均值能估计总量，短时峰值还会影响播放。

## 从文件到首帧

采集后，编码器把音频和视频各自压缩。封装器把轨道、时间信息和索引写进容器。播放器先解析容器，再找到相应解码器，按时间戳安排画面和声音。

同为 MP4 的两个文件可能装着不同编码的轨道。出现“有声音没画面”时，分别检查视频轨是否存在、当前设备能否解码、是否已经等到可独立解码的关键帧。只改扩展名不会改变编码。若编码兼容而封装不适配，可以考虑重新封装，避免不必要的转码。参见 [MDN 媒体容器](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Containers)。

## 手算一次卡顿

假设视频总码率恒定为 2 Mbit/s，已有 6 秒可播放内容，网络有效吞吐降到 1.5 Mbit/s。每秒只能补进 0.75 秒内容，净消耗 0.25 秒缓冲。若状态持续，约 24 秒后耗尽。切换到 1 Mbit/s 的版本后，每秒可净增加 0.5 秒缓冲。

**自测**　将同样的缓冲策略用于[实时通话](voip.md)会怎样？多等几秒能提升点播连续性，却让双方难以自然接话。设计会议资料库时，应分别测量[上传](../../backend/service/resumable-upload.md)耗时、点播首帧和通话端到端延迟。

## reference

- [FFmpeg](https://ffmpeg.org/) 👉🏻 [🐙](https://github.com/FFmpeg/FFmpeg)
    > FFmpeg is a collection of libraries and tools to process multimedia content such as audio, video, subtitles and related metadata.
- [JUCE](https://juce.com/) 👉🏻 [🐙](https://github.com/juce-framework/JUCE)
    > JUCE is an open-source cross-platform C++ application framework for desktop and mobile applications, including VST, VST3, AU, AUv3, LV2 and AAX audio plug-ins.
