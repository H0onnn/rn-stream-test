const NodeMediaServer = require("node-media-server");

const config = {
  rtmp: {
    ip: "0.0.0.0",
    port: 1935,
    chunk_size: 60000,
    gop_cache: true,
    ping: 30,
    ping_timeout: 60,
  },
  http: {
    ip: "0.0.0.0",
    port: 8000, // 상태 확인 및 HLS 송출용 웹 포트
    allow_origin: "*",
    mediaroot: "./media", // 녹화된 영상이 저장될 위치
  },
  trans: {
    ffmpeg: "/opt/homebrew/bin/ffmpeg", // [Mac/Linux] ffmpeg 경로 (which ffmpeg 로 확인)
    tasks: [
      {
        app: "live",
        mp4: true,
        mp4Flags: "[movflags=faststart]",
      },
    ],
  },
  auth: {
    api: true,
    api_user: "admin",
    api_pass: "admin",
  },
};

let nms = new NodeMediaServer(config);

// 연결 세션 추적
const activeSessions = new Map();

// 연결 시도 이벤트
nms.on("preConnect", (id, args) => {
  console.log("[연결 시도]", { id, ip: args.ip, port: args.port });
});

// 연결 성공 이벤트
nms.on("postConnect", (id, args) => {
  console.log("[연결 성공]", { id, ip: args.ip, port: args.port });
  activeSessions.set(id, {
    connectedAt: Date.now(),
    ip: args.ip,
    port: args.port,
  });
});

// 퍼블리시 요청 이벤트
nms.on("prePublish", (id, StreamPath, args) => {
  console.log("[퍼블리시 요청]", { id, StreamPath });
});

// 방송 시작 이벤트 - 상세 메타데이터 포함
nms.on("postPublish", (id, StreamPath, args) => {
  const session = activeSessions.get(id) || {};
  session.streamPath = StreamPath;
  session.publishedAt = Date.now();

  console.log("[방송 시작]", {
    id,
    StreamPath,
    startTime: new Date().toISOString(),
  });

  // 세션 정보 접근을 위한 타이머 (메타데이터는 스트림 시작 후 수신됨)
  setTimeout(() => {
    // nms.sessions에서 세션 직접 접근
    if (nms.sessions && nms.sessions.has(id)) {
      const nmsSession = nms.sessions.get(id);
      if (nmsSession) {
        console.log("[스트림 메타데이터]", {
          streamPath: StreamPath,
          // 비디오 정보
          videoCodec: nmsSession.videoCodec || "H.264",
          videoWidth: nmsSession.videoWidth,
          videoHeight: nmsSession.videoHeight,
          videoFrameRate: nmsSession.videoFps,
          videoBitrate: nmsSession.videoBitrate,
          videoProfile: nmsSession.videoProfileName,
          videoLevel: nmsSession.videoLevel,
          // 오디오 정보
          audioCodec: nmsSession.audioCodec || "AAC",
          audioSampleRate: nmsSession.audioSamplerate,
          audioChannels: nmsSession.audioChannels,
          audioBitrate: nmsSession.audioBitrate,
          // 클라이언트 정보
          clientIP: nmsSession.ip,
          timestamp: new Date().toISOString(),
        });
      }
    }
  }, 2000);
});

// 방송 종료 이벤트
nms.on("donePublish", (id, StreamPath, args) => {
  const session = activeSessions.get(id);
  if (session && session.publishedAt) {
    const duration = Date.now() - session.publishedAt;
    console.log("[방송 종료]", {
      id,
      StreamPath,
      duration: `${(duration / 1000).toFixed(2)}초`,
      endTime: new Date().toISOString(),
    });
  } else {
    console.log("[방송 종료]", { id, StreamPath });
  }
});

// 연결 종료 이벤트
nms.on("doneConnect", (id, args) => {
  console.log("[연결 종료]", { id });
  activeSessions.delete(id);
});

// 5초 마다 로깅
setInterval(() => {
  if (nms.sessions && nms.sessions.size > 0) {
    nms.sessions.forEach((session, id) => {
      if (session.isPublishing) {
        const bitrate = session.inBytesPerSecond
          ? (session.inBytesPerSecond * 8) / 1024 / 1024
          : 0;
        const duration = session.startTimestamp
          ? (Date.now() - session.startTimestamp) / 1000
          : 0;

        console.log("[실시간 스트림 상태]", {
          sessionId: id,
          streamPath: session.publishStreamPath,
          duration: `${duration.toFixed(1)}초`,
          receivedBytes: session.inBytes || 0,
          currentBitrate: `${bitrate.toFixed(2)} Mbps`,
          videoFrames: session.videoFrames || "N/A",
          audioFrames: session.audioFrames || "N/A",
        });
      }
    });
  }
}, 5000);

nms.run();

console.log(`
✓ RTMP Server started successfully
  - RTMP URL: rtmp://localhost:1935/live
  - HTTP API: http://localhost:8000
  - Media root: ./media
`);
