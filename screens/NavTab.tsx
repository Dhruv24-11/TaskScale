import React from 'react'
import { Text, TouchableOpacity, View, StyleSheet} from 'react-native'
export default function NavTab({active, onLogin, onRegister}:{
    active:'Login'|'Register'
    onLogin:()=>void;
    onRegister:()=>void;
}){
    return(
        <View style={styles.container}>
            <TouchableOpacity style={[styles.tab,active==='Login' && styles.activeTab]} onPress={onLogin}>
                <Text style={[styles.tabText, active ==='Login' && styles.activeText]}>Login</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.tab,active==='Register' && styles.activeTab]} onPress={onRegister}>
                <Text style={[styles.tabText, active ==='Register' && styles.activeText]}>Register</Text>
            </TouchableOpacity>
        </View>
    )
}
const styles = StyleSheet.create({
    container: {
    flexDirection: 'row',
    backgroundColor: '#f7ecec',
    borderRadius: 10,
    margin: 20,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  activeTab: {
    backgroundColor: '#fff',
    borderRadius: 8,
    elevation:4
  },
  tabText: {
    fontWeight: 'bold',
    color: '#777575',
  },
  activeText: {
    color: '#3B5BFC',
  },
})