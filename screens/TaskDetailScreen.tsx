import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { Task } from './AllTasksScreen';

const BRAND = '#210B2C';

export default function TaskDetailScreen({ route, navigation }: any) {
  const { task: initialTask, fromScreen } = route.params as { task: Task; fromScreen: string };
  const [task, setTask] = useState<Task>(initialTask);
  
  const [addColumnModalVisible, setAddColumnModalVisible] = useState(false);
  const [newColumnKey, setNewColumnKey] = useState('');
  const [newColumnValue, setNewColumnValue] = useState('');

  const fieldEntries = Object.entries(task.fields);

  const getPriorityStyle = (val: string) => {
    if (val === 'Critical') return { color: '#c0392b', bg: '#fdecea' };
    if (val === 'High') return { color: '#e67e22', bg: '#fef5ec' };
    if (val === 'Medium') return { color: '#2980b9', bg: '#eaf4fd' };
    if (val === 'Low') return { color: '#27ae60', bg: '#eafaf1' };
    return { color: '#555', bg: '#f5f5f5' };
  };

  const handleCompleteFromDetail = () => {
    // Fixed: Transition direct to root stack targets safely
    navigation.navigate('CompletedTasks', { completedTask: task });
    navigation.navigate('Tabs', {
      screen: 'AllTasks',
      params: { removeTaskId: task.id },
    });
  };

  const appendNewMetadataField = () => {
    if (!newColumnKey.trim() || !newColumnValue.trim()) {
      Alert.alert('Please fill out both key and value details.');
      return;
    }

    const updatedTaskStructure: Task = {
      ...task,
      fields: {
        ...task.fields,
        [newColumnKey.trim()]: newColumnValue.trim(),
      },
    };

    setTask(updatedTaskStructure);
    navigation.setParams({ task: updatedTaskStructure });
    navigation.navigate('Tabs', {
      screen: 'AllTasks',
      params: { updatedTask: updatedTaskStructure },
    });

    setNewColumnKey('');
    setNewColumnValue('');
    setAddColumnModalVisible(false);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={BRAND} />
      
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>Task Specifications</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.identityCard}>
          <Icon name="bookmark" size={22} color={BRAND} style={{ marginTop: 2 }} />
          <View style={{ flex: 1 }}>
            <Text style={styles.taskName}>{task.taskName}</Text>
            <View style={styles.projectRow}>
              <Text style={styles.projectLabel}>Project: </Text>
              <Text style={styles.projectName}>{task.projectName}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Metadata Parameters</Text>
          {fieldEntries.length > 0 ? (
            <View style={styles.fieldsCard}>
              {fieldEntries.map(([key, val], index) => {
                const isPriority = key === 'Priority';
                const ps = isPriority ? getPriorityStyle(val) : null;
                return (
                  <View key={key} style={[styles.fieldRow, index === fieldEntries.length - 1 && styles.fieldRowLast]}>
                    <Text style={styles.fieldKey}>{key}</Text>
                    {isPriority && ps ? (
                      <View style={[styles.priorityBadge, { backgroundColor: ps.bg }]}>
                        <Text style={[styles.priorityText, { color: ps.color }]}>{val}</Text>
                      </View>
                    ) : (
                      <Text style={styles.fieldVal}>{val}</Text>
                    )}
                  </View>
                );
              })}
            </View>
          ) : (
            <View style={styles.noFieldsWrap}>
              <Icon name="document-text-outline" size={36} color="#bbb" style={{ marginBottom: 6 }} />
              <Text style={styles.noFieldsText}>No fields specified</Text>
              <Text style={styles.noFieldsSub}>This is a basic task record.</Text>
            </View>
          )}
        </View>

        {fromScreen === 'AllTasks' && (
          <View style={styles.dualExecutionActionMatrix}>
            <TouchableOpacity 
              style={styles.addColumnBtn} 
              onPress={() => setAddColumnModalVisible(true)}
              activeOpacity={0.8}
            >
              <Icon name="add-circle-outline" size={20} color={BRAND} style={{ marginRight: 6 }} />
              <Text style={styles.addColumnBtnText}>Add Column</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.floatingActionBtn} 
              onPress={handleCompleteFromDetail} 
              activeOpacity={0.8}
            >
              <Icon name="checkmark-circle-outline" size={20} color="#fff" style={{ marginRight: 6 }} />
              <Text style={styles.floatingActionBtnText}>Complete</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      <Modal visible={addColumnModalVisible} transparent={true} animationType="fade">
        <View style={styles.promptModalDimOverlayContainer}>
          <View style={styles.promptDialogSurfaceBox}>
            <Text style={styles.promptDialogTitleText}>Add Custom Column</Text>
            <TextInput 
              style={styles.promptInputFieldBox}
              placeholder="Column Header Key (e.g., Risk Level)"
              placeholderTextColor="#999"
              value={newColumnKey}
              onChangeText={setNewColumnKey}
            />
            
            <TextInput 
              style={styles.promptInputFieldBox}
              placeholder="Value Parameter Data (e.g., Severe)"
              placeholderTextColor="#999"
              value={newColumnValue}
              onChangeText={setNewColumnValue}
            />

            <View style={styles.promptDialogActionButtonGroupRow}>
              <TouchableOpacity 
                style={[styles.promptDialogBtnBase, styles.promptDialogCancelBtn]}
                onPress={() => setAddColumnModalVisible(false)}
              >
                <Text style={styles.promptDialogCancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.promptDialogBtnBase, styles.promptDialogConfirmBtn]}
                onPress={appendNewMetadataField}
              >
                <Text style={styles.promptDialogConfirmBtnText}>Inject</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fcfcfc' },
  header: { backgroundColor: BRAND, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 14 },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { color: '#fff', fontSize: 19, fontWeight: '700', flex: 1, textAlign: 'center' },
  scroll: { padding: 16, paddingBottom: 40 },
  
  identityCard: { 
    backgroundColor: '#fff', 
    borderRadius: 14, 
    padding: 18, 
    flexDirection: 'row', 
    alignItems: 'flex-start', 
    borderWidth: 1, 
    borderColor: '#e2e8f0', 
    marginBottom: 18, 
    gap: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2
  },
  taskName: { fontSize: 20, fontWeight: '700', color: '#1a1a1a', letterSpacing: -0.3, marginBottom: 5 },
  projectRow: { flexDirection: 'row', alignItems: 'center' },
  projectLabel: { fontSize: 14, color: '#888', fontWeight: '500' },
  projectName: { fontSize: 15, color: BRAND, fontWeight: '700' },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: '#888', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10, marginLeft: 2 },
  
  fieldsCard: { 
    backgroundColor: '#fff', 
    borderRadius: 14, 
    borderWidth: 1, 
    borderColor: '#e2e8f0', 
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2
  },
  fieldRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 0.5, borderBottomColor: '#e2e8f0' },
  fieldRowLast: { borderBottomWidth: 0 },
  fieldKey: { fontSize: 15, color: '#555', fontWeight: '500' },
  fieldVal: { fontSize: 15, color: '#1a1a1a', fontWeight: '600' },
  priorityBadge: { borderRadius: 6, paddingHorizontal: 10, paddingVertical: 4 },
  priorityText: { fontSize: 14, fontWeight: '700' },
  noFieldsWrap: { alignItems: 'center', paddingVertical: 44, backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: '#e2e8f0', marginBottom: 24 },
  noFieldsText: { fontSize: 16, fontWeight: '600', color: '#555' },
  noFieldsSub: { fontSize: 14, color: '#888', marginTop: 4 },
  dualExecutionActionMatrix: { flexDirection: 'row', gap: 14, marginTop: 10 },
  addColumnBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: BRAND, borderRadius: 12, height: 50, backgroundColor: '#fff' },
  addColumnBtnText: { color: BRAND, fontSize: 15, fontWeight: '700' },
  floatingActionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: BRAND, borderRadius: 12, height: 50 },
  floatingActionBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  
  promptModalDimOverlayContainer: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.4)', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 },
  promptDialogSurfaceBox: { backgroundColor: '#fff', borderRadius: 18, padding: 22, width: '100%', shadowColor: '#000', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.2, shadowRadius: 7, elevation: 8 },
  promptDialogTitleText: { fontSize: 19, fontWeight: '700', color: '#222', marginBottom: 16, textAlign: 'center' },
  promptInputFieldBox: { backgroundColor: '#f4f4f6', height: 48, borderRadius: 8, borderWidth: 1, borderColor: '#e2e2e4', paddingHorizontal: 14, fontSize: 15, color: '#111', marginBottom: 14 },
  promptDialogActionButtonGroupRow: { flexDirection: 'row', gap: 14, justifyContent: 'flex-end', marginTop: 8 },
  promptDialogBtnBase: { paddingHorizontal: 18, paddingVertical: 12, borderRadius: 8, minWidth: 90, alignItems: 'center' },
  promptDialogCancelBtn: { backgroundColor: '#f5f5f5' },
  promptDialogCancelBtnText: { color: '#555', fontSize: 15, fontWeight: '600' },
  promptDialogConfirmBtn: { backgroundColor: BRAND },
  promptDialogConfirmBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' }
});