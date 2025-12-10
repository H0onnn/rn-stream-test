import { ApiVideoLiveStreamView } from "@api.video/react-native-livestream";
import { useRef, useState } from "react";
import {
  Alert,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { RTMP_CONFIG } from "./config/rtmp-config";

export default function HomeScreen() {
  const liveStreamRef = useRef<any>(null);
  const [isStreaming, setIsStreaming] = useState(false);

  const RTMP_URL = RTMP_CONFIG.getLibRtmpUrl();
  const STREAM_KEY = RTMP_CONFIG.getLibStreamKey();

  const handleStartStreaming = async () => {
    if (liveStreamRef.current) {
      try {
        console.log("[스트리밍 시작 시도]", {
          serverUrl: RTMP_URL,
          streamKey: STREAM_KEY,
        });

        await liveStreamRef.current.startStreaming(STREAM_KEY, RTMP_URL);
        setIsStreaming(true);
        Alert.alert("성공", "방송이 시작되었습니다!");
      } catch (e: any) {
        console.error("[스트리밍 시작 실패]", e);
        Alert.alert(
          "에러",
          `스트리밍 시작 실패: ${e.message}\n\n서버가 실행 중인지 확인하세요.\n서버 IP: ${RTMP_CONFIG.SERVER_IP}`
        );
      }
    }
  };

  const handleStopStreaming = async () => {
    if (liveStreamRef.current) {
      try {
        await liveStreamRef.current.stopStreaming();
        setIsStreaming(false);
        Alert.alert("알림", "방송이 종료되었습니다.");
      } catch (e) {
        console.error(e);
      }
    }
  };

  return (
    <View style={styles.container}>
      <ApiVideoLiveStreamView
        style={styles.streamView}
        ref={liveStreamRef}
        camera="back"
        video={{
          fps: 30,
          resolution: "720p",
          bitrate: 1 * 1024 * 1024,
        }}
        audio={{
          bitrate: 128000,
          sampleRate: 44100,
          isStereo: true,
        }}
        isMuted={false}
        enablePinchedZoom={true}
        onConnectionSuccess={() => {
          console.log("[성공] RTMP 서버 연결됨", {
            url: RTMP_URL,
            key: STREAM_KEY,
            timestamp: new Date().toISOString(),
          });
        }}
        onConnectionFailed={(code) => {
          console.error("[실패] RTMP 연결 실패", {
            errorCode: code,
            url: RTMP_URL,
            timestamp: new Date().toISOString(),
          });
          setIsStreaming(false);
          Alert.alert("연결 실패", `RTMP 연결 실패 (코드: ${code})`);
        }}
        onDisconnect={() => {
          console.log("[연결 끊김]", {
            timestamp: new Date().toISOString(),
            wasStreaming: isStreaming,
          });
          setIsStreaming(false);
          Alert.alert("연결 끊김", "RTMP 서버 연결이 끊어졌습니다.");
        }}
      />

      <SafeAreaView style={styles.controlsContainer}>
        <TouchableOpacity
          style={[
            styles.button,
            isStreaming ? styles.stopButton : styles.startButton,
          ]}
          onPress={isStreaming ? handleStopStreaming : handleStartStreaming}
        >
          <Text style={styles.buttonText}>
            {isStreaming ? "방송 중지 (Stop)" : "방송 시작 (Start)"}
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  streamView: {
    flex: 1,
  },
  controlsContainer: {
    position: "absolute",
    bottom: 30,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  button: {
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 30,
  },
  startButton: {
    backgroundColor: "#ff0000",
  },
  stopButton: {
    backgroundColor: "#555",
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
});
