import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  LayoutAnimation,
  UIManager,
  Platform,
  StatusBar,
  Modal,
  TouchableWithoutFeedback,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export interface Task {
  id: string;
  taskName: string;
  projectName: string;
  completedAt?: number;
  fields: Record<string, string>; 
}

interface CustomFieldEntry {
  id: string;
  keyName: string;
  type: 'text' | 'dropdown';
  value: string;
  dropdownOptions: string[]; 
  showDropdownMenu?: boolean;
}

const SAMPLE_TASKS: Task[] = [
  {
    id: '1',
    taskName: 'Update Project README',
    projectName: 'Internal Docs',
    fields: { Priority: 'High', Owner: 'Riya Shah', Department: 'Engineering', 'Due Date': 'Jun 20', Budget: '$2,000' },
  },
  {
    id: '2',
    taskName: 'Q4 Infrastructure Audit',
    projectName: 'Cloud Ops',
    fields: { Priority: 'Critical', Owner: 'Aditya Shreeyan', Department: 'DevOps', 'Due Date': 'Jun 25', Budget: '$8,500', Status: 'In Progress' },
  },
  {
    id: '3',
    taskName: 'Annual Security Compliance',
    projectName: 'Compliance',
    fields: { Priority: 'Critical', Owner: 'Sarah Chen', Department: 'InfoSec', 'Due Date': 'Oct 24', Budget: '$15,000' },
  },
];

const BRAND = '#210B2C';
const BRAND_LIGHT = '#f3eef5';

interface TaskCardProps {
  task: Task;
  onViewDetails: (task: Task) => void;
  onComplete: (task: Task) => void;
}

const TaskCard = ({ task, onViewDetails, onComplete }: TaskCardProps) => {
  const [expanded, setExpanded] = useState(false);
  const fieldCount = Object.keys(task.fields).length;
  const previewFields = Object.entries(task.fields);

  const toggle = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded(prev => !prev);
  };

  const getPriorityTextStyle = (priorityValue: string) => {
    const normalizedKey = priorityValue.toLowerCase();
    if (normalizedKey in styles) {
      return styles[normalizedKey as keyof typeof styles];
    }
    return null;
  };

  return (
    <View style={styles.card}>
      <TouchableOpacity 
        style={styles.cardHeader} 
        onPress={toggle} 
        activeOpacity={0.7}
      >
        <View style={styles.cardHeaderLeft}>
          <Icon name="ellipse-outline" size={18} color={BRAND} style={styles.dotIcon} />
          <View style={styles.cardTitles}>
            <Text style={styles.taskName} numberOfLines={expanded ? undefined : 1}>
              {task.taskName}
            </Text>
            <Text style={styles.projectName}>
              {task.projectName}
            </Text>
          </View>
        </View>
        
        <View style={styles.cardHeaderRight}>
          {fieldCount > 0 && !expanded && (
            <View style={styles.fieldPill}>
              <Text style={styles.fieldPillText}>+{fieldCount} fields</Text>
            </View>
          )}
          <Icon name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color="#777" />
        </View>
      </TouchableOpacity>

      {expanded && (
        <View style={styles.expandedContent}>
          {previewFields.length > 0 ? (
            <View style={styles.fieldsGrid}>
              {previewFields.map(([key, val]) => (
                <View key={key} style={styles.fieldItem}>
                  <Text style={styles.fieldKey}>
                    {key.toUpperCase()}
                  </Text>
                  <Text 
                    style={[
                      styles.fieldVal, 
                      key === 'Priority' && getPriorityTextStyle(val)
                    ]}
                  >
                    {val}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.noFields}>No fields defined for this task.</Text>
          )}

          <View style={styles.actionRow}>
            <TouchableOpacity 
              style={styles.detailBtn} 
              onPress={() => onViewDetails(task)} 
              activeOpacity={0.8}
            >
              <Text style={styles.detailBtnText}>View Detailed Report</Text>
              <Icon name="arrow-up-forward" size={15} color="#fff" style={{ marginLeft: 4 }} />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.completeBtn} 
              onPress={() => onComplete(task)} 
              activeOpacity={0.8}
            >
              <Icon name="checkmark" size={15} color="#1e8449" style={{ marginRight: 4 }} />
              <Text style={styles.completeBtnText}>Complete</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
};

export default function AllTasksScreen({ navigation, route }: any) {
  const [tasks, setTasks] = useState<Task[]>(SAMPLE_TASKS);
  const [search, setSearch] = useState('');
  const [menuVisible, setMenuVisible] = useState(false);
  
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [newTaskName, setNewTaskName] = useState('');
  const [newProjectName, setNewProjectName] = useState('');
  const [customFields, setCustomFields] = useState<CustomFieldEntry[]>([]);

  useEffect(() => {
    if (route.params?.removeTaskId) {
      setTasks(prev => prev.filter(t => t.id !== route.params.removeTaskId));
      navigation.setParams({ removeTaskId: undefined });
    }
    if (route.params?.updatedTask) {
      setTasks(prev => prev.map(t => t.id === route.params.updatedTask.id ? route.params.updatedTask : t));
      navigation.setParams({ updatedTask: undefined });
    }
  }, [route.params?.removeTaskId, route.params?.updatedTask]);

  const filtered = tasks.filter(
    t => t.taskName.toLowerCase().includes(search.toLowerCase()) ||
         t.projectName.toLowerCase().includes(search.toLowerCase())
  );

  const handleComplete = useCallback((task: Task) => {
    setTasks(prev => prev.filter(t => t.id !== task.id));
    // Navigates directly to the stack-level screen
    navigation.navigate('CompletedTasks', { completedTask: task });
  }, [navigation]);

  const handleViewDetails = useCallback((task: Task) => {
    navigation.navigate('TaskDetail', { task, fromScreen: 'AllTasks' });
  }, [navigation]);

  const addCustomFieldSlot = () => {
    const newSlot: CustomFieldEntry = {
      id: Math.random().toString(),
      keyName: '',
      type: 'text',
      value: '',
      dropdownOptions: ['Low', 'Medium', 'High', 'Critical'], 
      showDropdownMenu: false,
    };
    setCustomFields(prev => [...prev, newSlot]);
  };

  const removeCustomFieldSlot = (id: string) => {
    setCustomFields(prev => prev.filter(f => f.id !== id));
  };

  const updateCustomFieldObject = (id: string, updates: Partial<CustomFieldEntry>) => {
    setCustomFields(prev => prev.map(f => f.id === id ? { ...f, ...updates } : f));
  };

  const saveGeneratedTask = () => {
    if (!newTaskName.trim() || !newProjectName.trim()) {
      Alert.alert('Please fill out Task Name and Project Title.');
      return;
    }

    const compiledFields: Record<string, string> = {};
    customFields.forEach(f => {
      if (f.keyName.trim()) {
        compiledFields[f.keyName.trim()] = f.value.trim() || 'Unspecified';
      }
    });

    const newlyCreatedTask: Task = {
      id: Math.random().toString(),
      taskName: newTaskName.trim(),
      projectName: newProjectName.trim(),
      fields: compiledFields,
    };

    setTasks(prev => [newlyCreatedTask, ...prev]);
    setNewTaskName('');
    setNewProjectName('');
    setCustomFields([]);
    setCreateModalVisible(false);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
          <Icon name="menu-outline" size={28} color={BRAND} style={{ marginRight: 8 }} />
          <Text style={styles.headerTitle}>TaskScale</Text>
        </View>
        <Text style={styles.headerSub}>{tasks.length} ACTIVE</Text>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchRow}>
          <Icon name="search-outline" size={22} color="#666" style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search tasks..."
            placeholderTextColor="#888"
            value={search}
            onChangeText={setSearch}
          />
          <TouchableOpacity onPress={() => setMenuVisible(true)} style={styles.menuAnchorButton}>
            <Icon name="options-outline" size={22} color={BRAND} />
          </TouchableOpacity>
        </View>
      </View>

      <Modal visible={menuVisible} transparent={true} animationType="fade">
        <TouchableWithoutFeedback onPress={() => setMenuVisible(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.dropdownMenu}>
              <TouchableOpacity 
                style={styles.dropdownItem} 
                onPress={() => {
                  setMenuVisible(false);
                  // Fixed: Targets stack navigator screen route identifier
                  navigation.navigate('CompletedTasks');
                }}
              >
                <Icon name="checkmark-done-circle-outline" size={20} color={BRAND} style={{ marginRight: 8 }} />
                <Text style={styles.dropdownItemText}>View Completed Tasks</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      <Modal visible={createModalVisible} animationType="slide" transparent={true}>
        <View style={styles.formContainerSheet}>
          <SafeAreaView style={{ flex: 1 }}>
            <View style={styles.formHeaderRow}>
              <TouchableOpacity onPress={() => setCreateModalVisible(false)}>
                <Icon name="close" size={28} color="#333" />
              </TouchableOpacity>
              <Text style={styles.formSheetTitle}>Create New Task</Text>
              <TouchableOpacity onPress={saveGeneratedTask}>
                <Text style={styles.formSaveActionText}>Save</Text>
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.formScrollBody} keyboardShouldPersistTaps="handled">
              <Text style={styles.inputSectionLabel}>Core Deliverable Info</Text>
              <TextInput 
                style={styles.formInputBox}
                placeholder="Task Name (e.g. Design Landing System)"
                placeholderTextColor="#aaa"
                value={newTaskName}
                onChangeText={setNewTaskName}
              />
              <TextInput 
                style={styles.formInputBox}
                placeholder="Project Identifier (e.g. Avionics Stack)"
                placeholderTextColor="#aaa"
                value={newProjectName}
                onChangeText={setNewProjectName}
              />

              <View style={styles.dynamicFieldsHeadingRow}>
                <Text style={styles.inputSectionLabel}>Custom Task Attributes</Text>
                <TouchableOpacity style={styles.addFieldPillBtn} onPress={addCustomFieldSlot}>
                  <Icon name="add-circle-outline" size={16} color="#fff" style={{ marginRight: 4 }} />
                  <Text style={styles.addFieldPillBtnText}>Add Attribute</Text>
                </TouchableOpacity>
              </View>

              {customFields.map((field) => (
                <View key={field.id} style={styles.customFieldBuilderCard}>
                  <View style={styles.builderTopControlRow}>
                    <TextInput 
                      style={styles.builderKeyInput}
                      placeholder="Attribute Name"
                      placeholderTextColor="#bbb"
                      value={field.keyName}
                      onChangeText={(txt) => updateCustomFieldObject(field.id, { keyName: txt })}
                    />
                    
                    <View style={styles.typeToggleButtonGroup}>
                      <TouchableOpacity 
                        style={[styles.toggleBtnOption, field.type === 'text' && styles.toggleOptionActive]}
                        onPress={() => updateCustomFieldObject(field.id, { type: 'text', value: '' })}
                      >
                        <Text style={[styles.toggleOptionText, field.type === 'text' && styles.toggleOptionTextActive]}>Text</Text>
                      </TouchableOpacity>
                      <TouchableOpacity 
                        style={[styles.toggleBtnOption, field.type === 'dropdown' && styles.toggleOptionActive]}
                        onPress={() => updateCustomFieldObject(field.id, { type: 'dropdown', value: field.dropdownOptions[0] })}
                      >
                        <Text style={[styles.toggleOptionText, field.type === 'dropdown' && styles.toggleOptionTextActive]}>Menu</Text>
                      </TouchableOpacity>
                    </View>

                    <TouchableOpacity onPress={() => removeCustomFieldSlot(field.id)} style={styles.fieldDeleteActionAnchor}>
                      <Icon name="trash-outline" size={18} color="#e64c3c" />
                    </TouchableOpacity>
                  </View>

                  {field.type === 'text' ? (
                    <TextInput 
                      style={styles.builderValueInputBox}
                      placeholder="Enter value parameter data..."
                      placeholderTextColor="#ccc"
                      value={field.value}
                      onChangeText={(txt) => updateCustomFieldObject(field.id, { value: txt })}
                    />
                  ) : (
                    <View style={styles.dropdownSelectorWrapperRelative}>
                      <TouchableOpacity 
                        style={styles.dropdownDisplaySelectorBox}
                        onPress={() => updateCustomFieldObject(field.id, { showDropdownMenu: !field.showDropdownMenu })}
                      >
                        <Text style={styles.dropdownDisplaySelectorValueText}>{field.value || 'Select Option'}</Text>
                        <Icon name="chevron-down-outline" size={16} color="#666" />
                      </TouchableOpacity>
                      
                      {field.showDropdownMenu && (
                        <View style={styles.builderExpandedMenuCard}>
                          {field.dropdownOptions.map((opt) => (
                            <TouchableOpacity 
                              key={opt} 
                              style={styles.builderMenuOptionItem} 
                              onPress={() => {
                                updateCustomFieldObject(field.id, { value: opt, showDropdownMenu: false });
                              }}
                            >
                              <Text style={styles.builderMenuOptionItemText}>{opt}</Text>
                            </TouchableOpacity>
                          ))}
                        </View>
                      )}
                    </View>
                  )}
                </View>
              ))}
            </ScrollView>
          </SafeAreaView>
        </View>
      </Modal>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <TaskCard task={item} onViewDetails={handleViewDetails} onComplete={handleComplete} />
        )}
      />

      <TouchableOpacity 
        style={styles.fab} 
        activeOpacity={0.85} 
        onPress={() => setCreateModalVisible(true)}
      >
        <Icon name="add" size={32} color="#fff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fcfcfc' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 14, paddingBottom: 12, backgroundColor: '#fff' },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center' },
  headerTitle: { fontSize: 22, fontWeight: '700', color: BRAND, letterSpacing: -0.4 },
  headerSub: { fontSize: 13, color: '#666', fontWeight: '700' },
  searchContainer: { paddingHorizontal: 14, paddingVertical: 10, backgroundColor: '#fff', borderBottomWidth: 0.5, borderBottomColor: '#e8e8e8' },
  searchRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#fff', 
    borderRadius: 12, 
    paddingHorizontal: 14, 
    height: 50,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4
  },
  searchInput: { flex: 1, fontSize: 16, color: '#222', padding: 0 },
  menuAnchorButton: { paddingLeft: 12, borderLeftWidth: 1, borderLeftColor: '#ddd' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.2)' },
  dropdownMenu: { position: 'absolute', top: 120, right: 14, backgroundColor: '#fff', borderRadius: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 6, elevation: 5, padding: 6, width: 220 },
  dropdownItem: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 8 },
  dropdownItemText: { fontSize: 15, color: '#333', fontWeight: '500' },
  listContent: { paddingHorizontal: 14, paddingTop: 12, paddingBottom: 90 },
  
  card: { 
    backgroundColor: '#fff', 
    borderRadius: 14, 
    marginBottom: 14, 
    borderWidth: 1, 
    borderColor: '#e2e8f0', 
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
    elevation: 3
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 16 },
  cardHeaderLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  dotIcon: { marginRight: 12 },
  cardTitles: { flex: 1 },
  taskName: { fontSize: 17, fontWeight: '600', color: '#1a1a1a' },
  projectName: { fontSize: 14, color: '#666', marginTop: 3 },
  cardHeaderRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  fieldPill: { backgroundColor: BRAND_LIGHT, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4 },
  fieldPillText: { fontSize: 13, color: BRAND, fontWeight: '600' },
  expandedContent: { borderTopWidth: 0.5, borderTopColor: '#e2e8f0', paddingHorizontal: 16, paddingVertical: 16, backgroundColor: '#fbfbfd' },
  fieldsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginBottom: 16 },
  fieldItem: { minWidth: '45%', flex: 1 },
  fieldKey: { fontSize: 12, color: '#888', fontWeight: '700', marginBottom: 4, letterSpacing: 0.3 },
  fieldVal: { fontSize: 15, color: '#222', fontWeight: '500' },
  critical: { color: '#c0392b', fontWeight: '700' },
  high: { color: '#e67e22', fontWeight: '700' },
  medium: { color: '#2980b9', fontWeight: '700' },
  low: { color: '#27ae60', fontWeight: '700' },
  noFields: { fontSize: 14, color: '#bbb', fontStyle: 'italic', marginBottom: 16 },
  actionRow: { flexDirection: 'row', gap: 12, justifyContent: 'flex-end' },
  detailBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: BRAND, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 },
  detailBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  completeBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#eafaf1', borderWidth: 1, borderColor: '#a9dfbf', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 },
  completeBtnText: { color: '#1e8449', fontSize: 14, fontWeight: '600' },
  fab: { position: 'absolute', right: 24, bottom: 24, backgroundColor: BRAND, width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.25, shadowRadius: 5, elevation: 6 },
  
  formContainerSheet: { flex: 1, backgroundColor: '#fff', marginTop: 50, borderTopLeftRadius: 18, borderTopRightRadius: 18, shadowColor: '#000', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.15, shadowRadius: 6, elevation: 8 },
  formHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18, paddingVertical: 16, borderBottomWidth: 0.5, borderBottomColor: '#e2e8f0' },
  formSheetTitle: { fontSize: 19, fontWeight: '700', color: '#222' },
  formSaveActionText: { fontSize: 17, fontWeight: '700', color: BRAND },
  formScrollBody: { padding: 18 },
  inputSectionLabel: { fontSize: 13, fontWeight: '700', color: '#888', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10, marginTop: 6 },
  formInputBox: { backgroundColor: '#f5f5f7', height: 48, borderRadius: 8, paddingHorizontal: 14, fontSize: 15, color: '#222', marginBottom: 14, borderWidth: 1, borderColor: '#e2e8f0' },
  dynamicFieldsHeadingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, marginTop: 8 },
  addFieldPillBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: BRAND, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 99 },
  addFieldPillBtnText: { fontSize: 13, color: '#fff', fontWeight: '600' },
  customFieldBuilderCard: { backgroundColor: '#fcfcfd', borderRadius: 12, padding: 14, marginBottom: 14, borderWidth: 1, borderColor: '#e2e8f0' },
  builderTopControlRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  builderKeyInput: { flex: 1, backgroundColor: '#fff', height: 42, borderRadius: 6, borderWidth: 1, borderColor: '#cbd5e1', paddingHorizontal: 12, fontSize: 14, color: '#222' },
  typeToggleButtonGroup: { flexDirection: 'row', backgroundColor: '#e2e8f0', borderRadius: 6, padding: 4, height: 42, alignItems: 'center' },
  toggleBtnOption: { paddingHorizontal: 12, height: '100%', justifyContent: 'center', borderRadius: 4 },
  toggleOptionActive: { backgroundColor: '#fff', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 1, elevation: 1 },
  toggleOptionText: { fontSize: 13, fontWeight: '500', color: '#666' },
  toggleOptionTextActive: { color: '#000', fontWeight: '700' },
  fieldDeleteActionAnchor: { padding: 4 },
  builderValueInputBox: { backgroundColor: '#fff', height: 42, borderRadius: 6, borderWidth: 1, borderColor: '#cbd5e1', paddingHorizontal: 12, fontSize: 14, color: '#222' },
  dropdownSelectorWrapperRelative: { zIndex: 10 },
  dropdownDisplaySelectorBox: { backgroundColor: '#fff', height: 42, borderRadius: 6, borderWidth: 1, borderColor: '#cbd5e1', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12 },
  dropdownDisplaySelectorValueText: { fontSize: 14, color: '#333' },
  builderExpandedMenuCard: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 6, marginTop: 4, padding: 6 },
  builderMenuOptionItem: { padding: 10, borderRadius: 4 },
  builderMenuOptionItemText: { fontSize: 14, color: '#333' }
});