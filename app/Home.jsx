import { Modal, Pressable, Text, TextInput, View, Animated } from "react-native";
import AttendanceBox from "../components/AttendanceBox";
import { ScrollView } from "react-native-gesture-handler";
import AddButton from "../components/floatingAdd";
import { useState, useRef, useEffect } from "react";
import { styles } from "../Styles/home.js";
import { useSubject } from "../Store/subject.store.js";
import { useStore } from "../Store/calendar.store.js";

export default function Home() {
  const [modalVisible, setModalVisible] = useState(false);
  const [subjectName, setSubjectName] = useState("");

  const subjects = useSubject((state) => state.subjects);
  const setSubject = useSubject((state) => state.setSubject);
  const avgAttendance = useStore((state) => state.avgAttendance);

  // Animation values
  const modalScale = useRef(new Animated.Value(0)).current;
  const modalOpacity = useRef(new Animated.Value(0)).current;
  const fabRotation = useRef(new Animated.Value(0)).current;
  const fabScale = useRef(new Animated.Value(1)).current;

  // Animate modal open/close
  useEffect(() => {
    if (modalVisible) {
      Animated.parallel([
        Animated.spring(modalScale, {
          toValue: 1,
          tension: 80,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.timing(modalOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.spring(modalScale, {
          toValue: 0,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.timing(modalOpacity, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [modalVisible]);

  // FAB rotation animation
  const rotateFab = modalVisible ? "45deg" : "0deg";

  function onPress() {
    if (subjectName === "") return;
    
    // Animate button press
    Animated.sequence([
      Animated.timing(modalScale, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(modalScale, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setModalVisible(false);
      setSubject(subjectName);
      setSubjectName("");

      for (let i = 0; i < subjects.length; i++) {
        avgAttendance(subjects[i].id);
      }
    });
  }

  function handleFabPress() {
    // Animate FAB press
    Animated.sequence([
      Animated.spring(fabScale, {
        toValue: 0.9,
        tension: 300,
        friction: 10,
        useNativeDriver: true,
      }),
      Animated.spring(fabScale, {
        toValue: 1,
        tension: 300,
        friction: 10,
        useNativeDriver: true,
      }),
    ]).start();

    setModalVisible(!modalVisible);
  }

  const fabRotate = fabRotation.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "45deg"],
  });

  useEffect(() => {
    Animated.spring(fabRotation, {
      toValue: modalVisible ? 1 : 0,
      tension: 80,
      friction: 8,
      useNativeDriver: true,
    }).start();
  }, [modalVisible]);

  return (
    <View style={{ flex: 1, backgroundColor: "#0a0a0a" }}>
      <Modal visible={modalVisible} animationType="none" transparent={true}>
        <Animated.View
          style={[
            styles.modalWrapper,
            {
              opacity: modalOpacity,
            },
          ]}
        >
          <Animated.View
            style={[
              styles.modalContent,
              {
                transform: [{ scale: modalScale }],
              },
            ]}
          >
            <Text style={styles.modalTitle}>Add Subject</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter subject name"
              placeholderTextColor="rgba(255, 255, 255, 0.4)"
              value={subjectName}
              onChangeText={(text) => setSubjectName(text)}
            />
            <Pressable
              style={({ pressed }) => [
                styles.submitBtn,
                { opacity: pressed ? 0.8 : 1 },
              ]}
              onPress={() => onPress()}
            >
              <Text style={styles.submitText}>Submit</Text>
            </Pressable>
          </Animated.View>
        </Animated.View>
      </Modal>

      <View style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ paddingBottom: 120, paddingTop: 20 }}>
          {subjects.map((subject, index) => {
            if (subject.name === "") return null;
            return (
              <AttendanceBox
                key={subject.id}
                subjectName={subject.name}
                subjectId={subject.id}
                index={index}
              />
            );
          })}
        </ScrollView>

        <Animated.View
          style={{
            position: "absolute",
            bottom: 30,
            right: 30,
            transform: [
              { scale: fabScale },
              { rotate: fabRotate },
            ],
          }}
        >
          <Pressable
            style={({ pressed }) => [
              styles.fab,
              { opacity: pressed ? 0.9 : 1 },
            ]}
            onPress={handleFabPress}
          >
            <Text style={styles.fabText}>+</Text>
          </Pressable>
        </Animated.View>
      </View>
    </View>
  );
}