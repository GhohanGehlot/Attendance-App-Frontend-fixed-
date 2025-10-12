import { useState } from "react";
import { Pressable, Text, View, Modal } from "react-native";
import { styles } from "../Styles/home.js";
import { useNavigation } from "expo-router";
import { useSubject } from "../Store/subject.store.js";
import { useStore } from "../Store/calendar.store.js";
import AsyncStorage from "@react-native-async-storage/async-storage";


function AttendanceBox({ subjectName , subjectId }) {

    const navigate = useNavigation();
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    
  const removeSubject = useSubject((state) => state.removeSubject);
  const subjectAttendance = useStore((state) => state.attendance[subjectId]);
  const removeAttendance = useStore((state) => state.removeAttendance);

  

  const tracker = subjectAttendance?.attendanceTracker ?? {present : 0 , absent : 0};
   const attendancePerc = tracker.present + tracker.absent === 0 
     ? 0 
   : parseFloat(((tracker.present / (tracker.present + tracker.absent)) * 100).toFixed(1));


    function onDelete(id){
      removeSubject(id);
      removeAttendance(id);
      setShowDeleteModal(false);
    }

    
   

  return (
    <>
      <Pressable style={styles.attendanceBox} onPress={() => {navigate.navigate('Calendar' , { id: subjectId ,subject: subjectName})}}>
        <Pressable
          style={styles.deleteButton}
          onPress={() => setShowDeleteModal(true)}
        > 
          <Text style={{ color: "white", fontWeight: "bold", fontSize: 14 }}>X</Text>
        </Pressable>
        <Text style={styles.attendanceText}>{subjectName}</Text>
        <View style={styles.rightSection}>
          <Text style={[attendancePerc >= 75 ? styles.attendancePercPositive : styles.attendancePercNegative]}>{`${attendancePerc}%`}</Text>
        </View>
      </Pressable>

      <Modal
  visible={showDeleteModal}
  transparent={true}
  animationType="fade"
  onRequestClose={() => setShowDeleteModal(false)}
>
  <View style={styles.deleteModalOverlay}>
    <View style={styles.deleteModalContent}>
      <Text style={styles.deleteModalTitle}>Delete Subject?</Text>
      <Text style={styles.deleteModalMessage}>
        Are you sure you want to delete "{subjectName}"? This action cannot be undone.
      </Text>
      <View style={styles.deleteModalButtons}>
        <Pressable 
          style={[styles.deleteModalButton, styles.deleteCancelButton]}
          onPress={() => setShowDeleteModal(false)}
        >
          <Text style={styles.deleteCancelButtonText}>Cancel</Text>
        </Pressable>
        <Pressable 
          style={[styles.deleteModalButton, styles.deleteConfirmButton]}
          onPress={() => onDelete(subjectId)}
        >
          <Text style={styles.deleteConfirmButtonText}>Delete</Text>
        </Pressable>
      </View>
    </View>
  </View>
</Modal>
    </>
  );
}

export default AttendanceBox;