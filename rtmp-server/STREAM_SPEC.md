# RTMP 스트림 전송 사양

## 프로토콜

- **프로토콜**: RTMP (Real-Time Messaging Protocol)
- **전송 계층**: TCP/IP
- **포트**: 1935
- **앱 이름**: live
- **스트림 키**: myStream

## 데이터 형식

- **현재 방식**: Binary H.264 (원시 바이트 스트림)
- **청크 크기**: 60,000 bytes
- **Base64 인코딩**: 사용 안 함 (RTMP 프로토콜 특성상 바이너리 전송)

### JPEG Base64 전송 가능 여부

❌ **RTMP는 JPEG Base64 전송을 지원하지 않음**

- RTMP는 H.264, VP6 등의 비디오 코덱만 지원
- JPEG Base64로 전송하려면 다른 프로토콜 필요:
  - **WebSocket**: 프레임을 JPEG로 인코딩 후 Base64로 전송 가능
  - **WebRTC**: 실시간 영상 전송 (바이너리)
  - **HTTP Multipart**: MJPEG 스트리밍 (JPEG 시퀀스)
  - **Custom REST API**: 프레임별 JPEG Base64 POST

### 대안 방안

#### 1. WebSocket 서버 추가

- React Native에서 카메라 프레임을 JPEG로 캡처
- Base64로 인코딩하여 WebSocket으로 전송
- 서버에서 Base64 디코딩 및 처리

**장점**: 서버에서 직접 JPEG Base64 수신
**단점**: 클라이언트 부하 증가, 대역폭 비효율

#### 2. RTMP 유지 + 서버에서 변환 (권장)

- 현재 RTMP로 H.264 수신 (효율적)
- 서버에서 FFmpeg로 프레임 추출
- JPEG로 변환 후 Base64 인코딩하여 다른 시스템으로 전달

**장점**: 네트워크 효율성 유지, 서버에서만 변환
**단점**: 서버 CPU 부하

**FFmpeg 명령어 예시**:

```bash
# RTMP 스트림에서 초당 1프레임 추출하여 JPEG로 변환
ffmpeg -i rtmp://localhost:1935/live/myStream \
  -vf fps=1 -q:v 2 -f image2pipe \
  -c:v mjpeg pipe:1 | base64
```

## 비디오 스트림 (현재 RTMP 방식)

- **코덱**: H.264/AVC (바이너리)
- **해상도**: 1280x720 (720p)
- **프레임레이트**: 30 fps
- **비트레이트**: 2,000,000 bps (2 Mbps)
- **프로파일**: Baseline/Main/High (디바이스 의존)
- **GOP 구조**:
  - I-frame (키프레임): 전체 이미지 데이터, 큰 크기
  - P-frame: 이전 프레임 참조, 차분 데이터
  - B-frame: 양방향 예측 프레임
  - GOP 길이: 약 60 프레임 (2초마다 I-frame)

## 오디오 스트림

- **코덱**: AAC (Advanced Audio Coding)
- **샘플레이트**: 44,100 Hz
- **채널**: 2 (스테레오)
- **비트레이트**: 128,000 bps (128 kbps)

## 전송 구조

1. 클라이언트가 RTMP 핸드셰이크 시작
2. `connect` 커맨드로 앱에 연결
3. `publish` 커맨드로 스트림 송출 시작
4. 비디오/오디오 데이터를 RTMP 메시지로 전송
5. `deleteStream`으로 스트림 종료

### RTMP 메시지 타입

- **Type 8**: Audio Data (AAC)
- **Type 9**: Video Data (H.264)
- **Type 18**: Metadata (AMF0 형식)

### 데이터 흐름

```
React Native App (스트리머)
        ↓
   [카메라/마이크]
        ↓
  H.264/AAC 인코딩
        ↓
   RTMP 청크 생성
        ↓
 TCP/IP (포트 1935)
        ↓
 node-media-server
        ↓
    [처리/녹화]
        ↓
HTTP-FLV (포트 8000) → VLC/플레이어
```

## 재생 URL

- **RTMP**: `rtmp://192.168.45.176:1935/live/myStream`
- **HTTP-FLV**: `http://192.168.45.176:8000/live/myStream.flv` (권장)
- **녹화 파일**: `./media/live/myStream-[timestamp].mp4`

## 프레임 전송 방식

- **전송 단위**: 개별 프레임 (30fps = 초당 30 프레임)
- **인코딩**: H.264 NAL (Network Abstraction Layer) units
- **패키징**: RTMP 청크 (60,000 bytes)
- **전송 프로토콜**: TCP/IP 바이너리 스트림

### GOP (Group of Pictures) 구조

```
I-frame → P-frame → P-frame → P-frame → ... (약 60프레임) → I-frame
   ↑                                                            ↑
키프레임 (완전한 이미지)                                    다음 키프레임
```

## 비트레이트 및 대역폭

- **비디오**: 약 2 Mbps (가변 비트레이트, VBR)
- **오디오**: 128 kbps (고정 비트레이트, CBR)
- **총 대역폭**: ~2.1 Mbps
- **권장 네트워크**: 최소 3 Mbps 업로드 속도

## 지연 시간 (Latency)

- **GOP 캐시 지연**: 2-5초 (초기 버퍼링)
- **네트워크 지연**: 0.1-0.5초
- **총 지연**: 약 2-6초 (실시간 스트리밍 특성)

## 서버 모니터링

node-media-server는 다음 정보를 로깅합니다:

- 연결 시도/성공/종료
- 방송 시작/종료
- 스트림 메타데이터 (해상도, 코덱, 비트레이트)
- 실시간 스트림 상태 (5초마다)
  - 전송된 바이트
  - 현재 비트레이트
  - 비디오/오디오 프레임 수

## 문제 해결

### VLC에서 재생이 안 될 때

1. HTTP-FLV URL 사용: `http://192.168.45.176:8000/live/myStream.flv`
2. 스트리밍이 활성화되어 있는지 확인
3. 방화벽에서 8000번 포트 허용 확인

### FFplay로 테스트

```bash
# HTTP-FLV 방식
ffplay "http://192.168.45.176:8000/live/myStream.flv"

# RTMP 방식
ffplay "rtmp://192.168.45.176:1935/live/myStream"
```

### 녹화 파일이 생성되지 않을 때

- `rtmp-server/media` 디렉토리가 존재하는지 확인
- FFmpeg 경로가 올바른지 확인: `/opt/homebrew/bin/ffmpeg`
- 쓰기 권한 확인

## 추가 정보

### RTMP vs HTTP-FLV vs HLS

| 프로토콜 | 지연시간 | 호환성            | 용도               |
| -------- | -------- | ----------------- | ------------------ |
| RTMP     | 낮음     | Flash 필요        | 레거시 스트리밍    |
| HTTP-FLV | 낮음     | 대부분의 플레이어 | 실시간 재생 (권장) |
| HLS      | 높음     | 모든 브라우저     | VOD, 모바일        |

### 참고 자료

- [RTMP Specification](https://rtmp.veriskope.com/docs/spec/)
- [H.264 Overview](https://en.wikipedia.org/wiki/Advanced_Video_Coding)
- [node-media-server Documentation](https://github.com/illuspas/Node-Media-Server)
