import React, { useCallback, useRef, useState } from 'react';
import { 
  Alert, 
  Image, 
  Keyboard, 
  PermissionsAndroid, 
  Platform, 
  ScrollView,  
  StyleSheet, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  View 
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Dropdown } from 'react-native-element-dropdown';
import DatePicker from 'react-native-date-picker';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { BottomSheetBackdrop, BottomSheetModal, BottomSheetView } from '@gorhom/bottom-sheet';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/Ionicons';

export default function Register() {
  const navigation = useNavigation<any>();
  const bottomSheetModalRef = useRef<BottomSheetModal>(null);
  const snapPoints = ['25%'];

  const genderOptions = [
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
    { value: 'others', label: 'Others' }
  ];

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [gender, setGender] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [date, setDate] = useState(new Date());
  const [openDatePicker, setOpenDatePicker] = useState(false);
  const [dobLabel, setDobLabel] = useState('Select DOB');

  // Request camera access permissions on Android devices safely
  const requestCameraPermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: 'Camera Permission Required',
            message: 'TaskScale needs access to your camera to update your profile photo.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          },
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        return false;
      }
    }
    return true;
  };

  const handleCapturePhoto = async () => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) {
      Alert.alert('Permission Denied', 'Camera access is required to take photos.');
      return;
    }

    launchCamera(
      { mediaType: 'photo', quality: 0.7, cameraType: 'front' },
      (response) => {
        if (response.didCancel) return;
        if (response.errorMessage) {
          Alert.alert('Camera Error', response.errorMessage);
          return;
        }
        if (response.assets && response.assets[0].uri) {
          setImageUri(response.assets[0].uri);
          bottomSheetModalRef.current?.dismiss();
        }
      }
    );
  };

  const handleChooseFromLibrary = () => {
    launchImageLibrary(
      { mediaType: 'photo', quality: 0.7 },
      (response) => {
        if (response.didCancel) return;
        if (response.errorMessage) {
          Alert.alert('Gallery Error', response.errorMessage);
          return;
        }
        if (response.assets && response.assets[0].uri) {
          setImageUri(response.assets[0].uri);
          bottomSheetModalRef.current?.dismiss();
        }
      }
    );
  };

  const handleRegister = async () => {
    if (!name || !email || !gender || dobLabel === 'Select DOB') {
      Alert.alert('Form Incomplete', 'Please fill in all standard details to proceed.');
      return;
    }

    try {
      const userProfile = {
        name: name.trim(),
        email: email.trim(),
        gender,
        dob: dobLabel,
        imageUri: imageUri  
      };
      await AsyncStorage.setItem('user_profile', JSON.stringify(userProfile));
      navigation.replace('Tabs');
    } catch (e) {
      Alert.alert('Storage Error', 'Could not save profile metadata.');
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
      <Text style={styles.titleLabel}>Create Account</Text>

      <View style={styles.avatarRootWrapper}>
        <TouchableOpacity 
          style={styles.avatarClickTarget} 
          onPress={() => {
            Keyboard.dismiss();
            bottomSheetModalRef.current?.present();
          }}
          activeOpacity={0.85}
        >
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatarPlaceholderBox}>
              <Icon name="camera-outline" size={28} color="#666" />
              <Text style={styles.avatarPlaceholderText}>Add Photo</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <TextInput
        style={styles.input}
        placeholder="Full Name"
        placeholderTextColor="#999"
        value={name}
        onChangeText={setName}
      />

      <TextInput
        style={styles.input}
        placeholder="Email Address"
        placeholderTextColor="#999"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <View style={styles.rowContainer}>
        <View style={styles.genderContainer}>
          <Dropdown
            style={styles.dropdown}
            placeholderStyle={styles.placeholderStyle}
            selectedTextStyle={styles.selectedTextStyle}
            data={genderOptions}
            labelField="label"
            valueField="value"
            placeholder="Gender"
            value={gender}
            onChange={item => setGender(item.value)}
          />
        </View>

        <TouchableOpacity style={styles.dobContainer} onPress={() => setOpenDatePicker(true)}>
          <Text style={styles.dobText}>{dobLabel}</Text>
        </TouchableOpacity>
      </View>

      <DatePicker
        modal
        open={openDatePicker}
        date={date}
        mode="date"
        maximumDate={new Date()}
        onConfirm={(selectedDate) => {
          setOpenDatePicker(false);
          setDate(selectedDate);
          setDobLabel(selectedDate.toLocaleDateString('en-IN'));
        }}
        onCancel={() => setOpenDatePicker(false)}
      />

      <TouchableOpacity style={styles.registerBtn} onPress={handleRegister} activeOpacity={0.8}>
        <Text style={styles.registerBtnText}>Register & Continue</Text>
      </TouchableOpacity>

      <BottomSheetModal
        ref={bottomSheetModalRef}
        index={0}
        snapPoints={snapPoints}
        backdropComponent={(props) => (
          <BottomSheetBackdrop {...props} disappearsOnIndex={-1} appearsOnIndex={0} />
        )}
      >
        <BottomSheetView style={styles.bottomSheetContent}>
          <Text style={styles.sheetHeaderTitle}>Profile Image</Text>
          
          <TouchableOpacity style={styles.sheetOptionRow} onPress={handleCapturePhoto}>
            <Icon name="camera" size={22} color="#210B2C" />
            <Text style={styles.sheetOptionText}>Take Photo with Camera</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.sheetOptionRow} onPress={handleChooseFromLibrary}>
            <Icon name="images" size={22} color="#210B2C" />
            <Text style={styles.sheetOptionText}>Choose from Gallery</Text>
          </TouchableOpacity>
        </BottomSheetView>
      </BottomSheetModal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff'
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 10,
    paddingBottom: 40
  },
  titleLabel: {
    fontSize: 22,
    fontWeight: '700',
    color: '#210B2C',
    marginBottom: 16,
  },
  avatarRootWrapper: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatarClickTarget: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#f5f5f7',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarPlaceholderBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarPlaceholderText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginTop: 4,
  },
  input: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 14,
    height: 50,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#bcbcbc',
    fontSize: 15,
    color: '#000',
    marginBottom: 16
  },
  rowContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  genderContainer: {
    width: '48%',
  },
  dropdown: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#bcbcbc',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 50,
  },
  placeholderStyle: {
    fontSize: 15,
    color: '#999',
  },
  selectedTextStyle: {
    fontSize: 15,
    color: '#000',
  },
  dobContainer: {
    width: '48%',
    height: 50,
    borderWidth: 1,
    borderColor: '#bcbcbc',
    borderRadius: 8,
    backgroundColor: '#fff',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  dobText: {
    color: '#000',
    fontSize: 15,
  },
  registerBtn: {
    backgroundColor: '#210B2C',
    borderRadius: 8,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2
  },
  registerBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600'
  },
  bottomSheetContent: {
    paddingHorizontal: 24,
    paddingVertical: 10,
  },
  sheetHeaderTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 18,
  },
  sheetOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 0.5,
    borderBottomColor: '#f1f5f9',
  },
  sheetOptionText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#333',
    marginLeft: 12,
  },
});