import { Pressable, Text, View, Animated, ScrollView, Modal } from "react-native";
import { CalendarList, CalendarProvider } from "react-native-calendars";
import { styles } from "../Styles/calendar";
import { useState, useRef, useEffect } from "react";
import { useStore } from "../Store/calendar.store";

// Custom Menu Component (replaces react-native-paper Menu)
function CustomMenu({ visible, onDismiss, onPresent, onAbsent, onClear }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 200,
          friction: 15,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 0.9,
          duration: 100,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <Modal transparent visible={visible} onRequestClose={onDismiss} animationType="none">
      <Pressable style={{ flex: 1 }} onPress={onDismiss}>
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "rgba(0,0,0,0.5)" }}>
          <Animated.View
            style={{
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
              backgroundColor: "rgba(20, 20, 25, 0.98)",
              borderRadius: 16,
              borderWidth: 1,
              borderColor: "rgba(255, 255, 255, 0.1)",
              overflow: "hidden",
              minWidth: 200,
            }}
          >
            <Pressable
              style={({ pressed }) => ({
                paddingVertical: 16,
                paddingHorizontal: 24,
                backgroundColor: pressed ? "rgba(16, 185, 129, 0.1)" : "transparent",
              })}
              onPress={onPresent}
            >
              <Text style={{ color: "#10b981", fontWeight: "700", fontSize: 16 }}>✓ Present</Text>
            </Pressable>

            <View style={{ height: 1, backgroundColor: "rgba(255, 255, 255, 0.05)" }} />

            <Pressable
              style={({ pressed }) => ({
                paddingVertical: 16,
                paddingHorizontal: 24,
                backgroundColor: pressed ? "rgba(239, 68, 68, 0.1)" : "transparent",
              })}
              onPress={onAbsent}
            >
              <Text style={{ color: "#ef4444", fontWeight: "700", fontSize: 16 }}>✕ Absent</Text>
            </Pressable>

            <View style={{ height: 1, backgroundColor: "rgba(255, 255, 255, 0.05)" }} />

            <Pressable
              style={({ pressed }) => ({
                paddingVertical: 16,
                paddingHorizontal: 24,
                backgroundColor: pressed ? "rgba(107, 114, 128, 0.1)" : "transparent",
              })}
              onPress={onClear}
            >
              <Text style={{ color: "#6b7280", fontWeight: "600", fontSize: 16 }}>⟲ Clear</Text>
            </Pressable>
          </Animated.View>
        </View>
      </Pressable>
    </Modal>
  );
}

// Animated Day Component
function AnimatedDay({ date, dayData, isCurrentDay, onPress, visibleMenu, onDismiss, onPresent, onAbsent, onClear }) {
  const presentCount = dayData?.present ?? 0;
  const absentCount = dayData?.absent ?? 0;
  
  // Animation refs
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const bgColorAnim = useRef(new Animated.Value(0)).current;

  // Determine background color value
  let colorValue = 0; // white/neutral
  if (presentCount > absentCount && presentCount > 0) colorValue = 1; // green
  else if (absentCount > presentCount && absentCount > 0) colorValue = 2; // red
  else if (presentCount > 0 || absentCount > 0) colorValue = 3; // yellow

  // Animate background color change
  useEffect(() => {
    Animated.timing(bgColorAnim, {
      toValue: colorValue,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [colorValue]);

  const bgColor = bgColorAnim.interpolate({
    inputRange: [0, 1, 2, 3],
    outputRange: [
      "rgba(255, 255, 255, 0.08)", // neutral
      "rgba(16, 185, 129, 0.25)",   // green
      "rgba(239, 68, 68, 0.25)",    // red
      "rgba(251, 191, 36, 0.25)",   // yellow
    ],
  });

  const borderColor = bgColorAnim.interpolate({
    inputRange: [0, 1, 2, 3],
    outputRange: [
      "rgba(255, 255, 255, 0.15)",
      "rgba(16, 185, 129, 0.6)",
      "rgba(239, 68, 68, 0.6)",
      "rgba(251, 191, 36, 0.6)",
    ],
  });

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      tension: 300,
      friction: 10,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 300,
      friction: 10,
      useNativeDriver: true,
    }).start();
  };

  return (
    <View>
      <CustomMenu
        visible={visibleMenu && isCurrentDay}
        onDismiss={onDismiss}
        onPresent={onPresent}
        onAbsent={onAbsent}
        onClear={onClear}
      />
      
      <Animated.View
        style={{
          transform: [{ scale: scaleAnim }],
        }}
      >
        <Animated.View
          style={[
            styles.dayContainer,
            {
              backgroundColor: bgColor,
              borderWidth: isCurrentDay ? 2 : 1,
              borderColor: isCurrentDay ? "#6366f1" : borderColor,
            },
          ]}
        >
          <Pressable
            onPress={onPress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            style={{ alignItems: "center", justifyContent: "center", width: 50, height: 50 }}
          >
            <Text style={styles.dayText}>{date.day}</Text>
            {(presentCount > 0 || absentCount > 0) && (
              <Text style={[styles.dayStats, { color: "#ffffff" }]}>
                P:{presentCount} A:{absentCount}
              </Text>
            )}
          </Pressable>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

// Main Calendar Component
export default function Calendar({ route }) {
  const { id, subject } = route.params;
  const [visibleMenu, setVisibleMenu] = useState(false);
  const [menuDate, setMenuDate] = useState("");

  const attendance = useStore((state) => state.attendance);
  const markPresent = useStore((state) => state.markPresent);
  const markAbsent = useStore((state) => state.markAbsent);
  const clearAttendance = useStore((state) => state.clearAttendance);
  const attendancePerc = useStore((state) => state.attendancePerc);

  const tracker = attendance[id]?.attendanceTracker ?? { present: 0, absent: 0 };

  // Stats animation
  const statsOpacity = useRef(new Animated.Value(0)).current;
  const statsSlide = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(statsOpacity, {
        toValue: 1,
        duration: 600,
        delay: 300,
        useNativeDriver: true,
      }),
      Animated.spring(statsSlide, {
        toValue: 0,
        tension: 50,
        friction: 8,
        delay: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  function present(date) {
    markPresent(id, date);
    setVisibleMenu(false);
  }

  function absent(date) {
    markAbsent(id, date);
    setVisibleMenu(false);
  }

  function Clear(date) {
    clearAttendance(id, date);
    setVisibleMenu(false);
  }

  const percentage = attendancePerc(id);
  const percentageColor = percentage >= 75 ? "#10b981" : percentage >= 50 ? "#fbbf24" : "#ef4444";

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={{ height: 420, marginBottom: 20 }}>
        <CalendarProvider>
          <CalendarList
            id={id}
            futureScrollRange={24}
            horizontal={true}
            pagingEnabled={true}
            style={styles.calendar}
            calendarHeight={400}
            theme={{
              backgroundColor: "transparent",
              calendarBackground: "transparent",
              monthTextColor: "#ffffff",
              textMonthFontWeight: "800",
              textMonthFontSize: 20,
              textDayHeaderFontWeight: "600",
              dayTextColor: "#ffffff",
              textDisabledColor: "rgba(255, 255, 255, 0.3)",
            }}
            dayComponent={({ date }) => {
              const dayData = attendance[id]?.days?.[date.dateString];
              const isCurrentDay = menuDate === date.dateString;

              return (
                <AnimatedDay
                  date={date}
                  dayData={dayData}
                  isCurrentDay={isCurrentDay}
                  onPress={() => {
                    setMenuDate(date.dateString);
                    setVisibleMenu(true);
                  }}
                  visibleMenu={visibleMenu}
                  onDismiss={() => setVisibleMenu(false)}
                  onPresent={() => present(date.dateString)}
                  onAbsent={() => absent(date.dateString)}
                  onClear={() => Clear(date.dateString)}
                />
              );
            }}
          />
        </CalendarProvider>
      </View>

      <Animated.View
        style={[
          styles.statsContainer,
          {
            opacity: statsOpacity,
            transform: [{ translateY: statsSlide }],
          },
        ]}
      >
        <Text style={styles.statsTitle}>{subject}</Text>

        <View style={[styles.statsRow, { borderLeftColor: percentageColor }]}>
          <Text style={styles.statsLabel}>Attendance Percentage:</Text>
          <Text style={[styles.statsValue, { color: percentageColor }]}>{percentage}%</Text>
        </View>

        <View style={styles.statsRow}>
          <Text style={styles.statsLabel}>Total Lectures Present:</Text>
          <Text style={[styles.statsValue, { color: "#10b981" }]}>{tracker.present}</Text>
        </View>

        <View style={styles.statsRow}>
          <Text style={styles.statsLabel}>Total Lectures Absent:</Text>
          <Text style={[styles.statsValue, { color: "#ef4444" }]}>{tracker.absent}</Text>
        </View>

        <View style={styles.statsRow}>
          <Text style={styles.statsLabel}>Overall Total Lectures:</Text>
          <Text style={styles.statsValue}>{tracker.present + tracker.absent}</Text>
        </View>
      </Animated.View>
    </ScrollView>
  );
}