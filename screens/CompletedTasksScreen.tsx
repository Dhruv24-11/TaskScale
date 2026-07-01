import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  StatusBar,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Task } from './AllTasksScreen'; 
import { SafeAreaView } from 'react-native-safe-area-context';

const BRAND = '#210B2C';

const INITIAL_ARCHIVE: Task[] = [
  {
    id: 'archived-1',
    taskName: 'Review Deployment Playbook',
    projectName: 'Cloud Ops',
    completedAt: Date.now() - 3600000 * 2,
    fields: { Priority: 'Medium', Owner: 'Aditya Shreeyan' }
  },
  {
    id: 'archived-2',
    taskName: 'Sign Off Legal Contract',
    projectName: 'Compliance',
    completedAt: Date.now() - 3600000 * 24,
    fields: { Priority: 'High', Approver: 'Yash Vardhan' }
  }
];

interface CompletedCardProps {
  task: Task;
  onViewDetails: (task: Task) => void;
}

const CompletedTaskCard = ({ task, onViewDetails }: CompletedCardProps) => {
  const fieldCount = Object.keys(task.fields).length;
  const completedAt = task.completedAt
    ? new Date(task.completedAt).toLocaleString('en-IN', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Recent';

  return (
    <TouchableOpacity style={styles.card} onPress={() => onViewDetails(task)} activeOpacity={0.7}>
      <View style={styles.cardLeft}>
        <View style={styles.checkCircle}>
          <Icon name="checkmark" size={18} color="#1e8449" />
        </View>
        <View style={styles.cardText}>
          <Text style={styles.taskName}>{task.taskName}</Text>
          <Text style={styles.projectName}>{task.projectName}</Text>
          <Text style={styles.completedAt}>Completed {completedAt}</Text>
        </View>
      </View>
      <View style={styles.cardRight}>
        {fieldCount > 0 && (
          <View style={styles.fieldPill}><Text style={styles.fieldPillText}>+{fieldCount}</Text></View>
        )}
        <Icon name="chevron-forward" size={20} color="#bbb" />
      </View>
    </TouchableOpacity>
  );
};

export default function CompletedTasksScreen({ route, navigation }: any) {
  const [completedTasks, setCompletedTasks] = useState<Task[]>(INITIAL_ARCHIVE);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const targetParamSource = route.params?.completedTask;
    
    if (targetParamSource) {
      const newTask: Task = {
        ...targetParamSource,
        completedAt: targetParamSource.completedAt || Date.now(),
      };
      
      setCompletedTasks(prev => {
        if (prev.some(t => t.id === newTask.id)) return prev;
        return [newTask, ...prev];
      });

      navigation.setParams({ completedTask: undefined });
    }
  }, [route.params?.completedTask]);

  const filtered = completedTasks.filter(
    t => t.taskName.toLowerCase().includes(search.toLowerCase()) ||
         t.projectName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      <View style={styles.header}>
        {/* Added standard back gesture support to route cleanly back to Tab Layout screens */}
        <TouchableOpacity style={styles.backButtonAnchor} onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color={BRAND} />
        </TouchableOpacity>
        <View style={{ alignItems: 'center', flex: 1, marginRight: 40 }}>
          <Text style={styles.headerTitle}>Completed Archive</Text>
          <Text style={styles.headerSub}>{completedTasks.length} COMPLETED</Text>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchRow}>
          <Icon name="search-outline" size={22} color="#666" style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search archive..."
            placeholderTextColor="#888"
            value={search}
            onChangeText={setSearch}
          />
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item, index) => item.id + (item.completedAt || index).toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item, index }) => (
          <>
            {index === 0 && !search && (
              <View style={styles.recentBadgeWrap}>
                <View style={styles.recentBadge}>
                  <Icon name="time-outline" size={14} color="#1e8449" style={{ marginRight: 4 }} />
                  <Text style={styles.recentBadgeText}>Most Recent</Text>
                </View>
              </View>
            )}
            <CompletedTaskCard 
              task={item} 
              onViewDetails={(t) => navigation.navigate('TaskDetail', { task: t, fromScreen: 'CompletedTasks' })} 
            />
          </>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fcfcfc' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 14, backgroundColor: '#fff', borderBottomWidth: 0.5, borderBottomColor: '#e2e8f0' },
  backButtonAnchor: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 19, fontWeight: '700', color: BRAND, textAlign: 'center' },
  headerSub: { fontSize: 13, color: '#666', fontWeight: '600', marginTop: 2, textAlign: 'center' },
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
  listContent: { paddingHorizontal: 14, paddingTop: 12, paddingBottom: 50 },
  recentBadgeWrap: { alignItems: 'flex-start', marginBottom: 12, marginTop: 4 },
  recentBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#eafaf1', borderRadius: 99, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, borderColor: '#a9dfbf' },
  recentBadgeText: { fontSize: 13, color: '#1e8449', fontWeight: '700' },
  
  card: { 
    backgroundColor: '#fff', 
    borderRadius: 14, 
    marginBottom: 12, 
    borderWidth: 1, 
    borderColor: '#e2e8f0', 
    padding: 16, 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3
  },
  cardLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 14 },
  checkCircle: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#eafaf1', borderWidth: 1, borderColor: '#a9dfbf', alignItems: 'center', justifyContent: 'center' },
  cardText: { flex: 1 },
  taskName: { fontSize: 16, fontWeight: '600', color: '#777', textDecorationLine: 'line-through' },
  projectName: { fontSize: 14, color: '#aaa', marginTop: 3 },
  completedAt: { fontSize: 13, color: '#999', marginTop: 3 },
  cardRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  fieldPill: { backgroundColor: '#f5f5f5', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1, borderColor: '#e2e8f0' },
  fieldPillText: { fontSize: 12, color: '#666', fontWeight: '700' }
});