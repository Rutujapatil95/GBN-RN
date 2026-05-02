// import React, { useState, useRef, useEffect } from 'react';
// import {
//   View,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   StyleSheet,
//   StatusBar,
//   ImageBackground,
//   Animated,
//   Dimensions,
//   Modal,
//   Alert,
//   ScrollView,
//   FlatList,
// } from 'react-native';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { BASE_URL } from '@env';
// import { launchImageLibrary } from 'react-native-image-picker';
// import { Image } from 'react-native';

// const { width } = Dimensions.get('window');

// export default function RegisterScreen({ navigation }) {
//   const [step, setStep] = useState(1);
//   const slideAnim = useRef(new Animated.Value(0)).current;

//   const [form, setForm] = useState({
//     name: '',
//     email: '',
//     mobile: '',
//     otp: '',
//     companyName: '',
//     chapterId: '',
//     password: '',
//     confirmPassword: '',
//   });

//   const [showPassword, setShowPassword] = useState(false);
//   const [showConfirmPassword, setShowConfirmPassword] = useState(false);

//   const [chapters, setChapters] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [chaptersLoading, setChaptersLoading] = useState(true);
//   const [chaptersError, setChaptersError] = useState('');
//   const [logo, setLogo] = useState(null);

//   const [otpModal, setOtpModal] = useState(false);
//   const [otpVerified, setOtpVerified] = useState(false);
//   const [otpLoading, setOtpLoading] = useState(false);
//   const [otpError, setOtpError] = useState('');
//   const [verifyLoading, setVerifyLoading] = useState(false);
//   const [verifyError, setVerifyError] = useState('');
//   const [chapterDropdownVisible, setChapterDropdownVisible] = useState(false);

//   const BASE_URL = BASE_URL || 'http://192.168.1.11:5000/api/';

//   const LOCAL_CHAPTERS = [
//     { _id: '1', name: 'Mumbai Chapter', city: 'Mumbai' },
//     { _id: '2', name: 'Bangalore Chapter', city: 'Bangalore' },
//     { _id: '3', name: 'Delhi Chapter', city: 'Delhi' },
//     { _id: '4', name: 'Pune Chapter', city: 'Pune' },
//     { _id: '5', name: 'Hyderabad Chapter', city: 'Hyderabad' },
//   ];

//   const saveTokens = async (accessToken, refreshToken) => {
//     if (accessToken) {
//       await AsyncStorage.setItem('accessToken', accessToken);
//     }
//     if (refreshToken) {
//       await AsyncStorage.setItem('refreshToken', refreshToken);
//     }
//   };

//   const refreshAccessToken = async () => {
//     try {
//       const refreshToken = await AsyncStorage.getItem('refreshToken');
//       if (!refreshToken) {
//         console.log('No refresh token available');
//         return false;
//       }

//       const response = await fetch(`${BASE_URL}auth/refresh-token`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({ refreshToken }),
//       });

//       const data = await response.json();
//       if (response.ok && data.success && data.data?.accessToken) {
//         await saveTokens(data.data.accessToken, data.data.refreshToken);
//         console.log('✅ Access token refreshed successfully');
//         return true;
//       }

//       console.log('Unable to refresh token:', data.message || response.status);
//       return false;
//     } catch (error) {
//       console.log('Refresh token error:', error.message);
//       return false;
//     }
//   };

//   useEffect(() => {
//     initializeApp();
//   }, []);

//   const initializeApp = async () => {
//     try {
//       setChapters(LOCAL_CHAPTERS);
//       setChaptersLoading(false);
//     } catch (error) {
//       console.log('Error initializing chapters:', error);
//       setChaptersLoading(false);
//       setChaptersError('Unable to load chapter list');
//     }
//   };

//   const fetchChapters = async () => {
//     setChapters(LOCAL_CHAPTERS);
//     setChaptersLoading(false);
//   };

//   const handleRegistration = async () => {
//     if (!isStep4Valid()) {
//       Alert.alert('Error', 'Passwords must match and cannot be blank.');
//       return;
//     }

//     setRegisterLoading(true);

//     try {
//       // Prepare form data for multipart upload
//       const formData = new FormData();
//       formData.append('name', form.name.trim());
//       formData.append('email', form.email.trim());
//       formData.append('mobile', form.mobile.trim());
//       formData.append('password', form.password);
//       formData.append('companyName', form.companyName.trim());
//       formData.append('chapterId', form.chapterId);

//       // Add logo if selected
//       if (logo) {
//         const logoUri = logo.uri;
//         const logoName = logo.fileName || `logo_${Date.now()}.jpg`;
//         const logoType = logo.type || 'image/jpeg';

//         formData.append('companyLogo', {
//           uri: logoUri,
//           name: logoName,
//           type: logoType,
//         });
//       }

//       console.log('Submitting registration...');

//       const response = await fetch(`${BASE_URL}auth/register`, {
//         method: 'POST',
//         body: formData,
//         // Don't set Content-Type header manually for FormData
//       });

//       const data = await response.json();

//       if (response.ok && data.success) {
//         // Registration successful - new user
//         console.log('Registration successful:', data);
//         await AsyncStorage.setItem('userEmail', form.email);
//         setUserStatus('pending');
//         setStatusMessage('⏳ Your account is in review. You will be notified once approved.');
//         setShowStatusModal(true);
//       } else if (data.message === 'Email already registered') {
//         // User already exists - check status
//         console.log('User already exists, checking status...');
//         await checkUserStatus();
//       } else {
//         // Other registration error
//         Alert.alert('Registration Failed', data.message || 'Something went wrong');
//       }
//     } catch (error) {
//       console.error('Registration error:', error);
//       Alert.alert('Error', 'Network error. Please try again.');
//     } finally {
//       setRegisterLoading(false);
//     }
//   };

//   const checkUserStatus = async () => {
//     try {
//       const response = await fetch(`${BASE_URL}auth/check-status`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({ email: form.email }),
//       });

//       const data = await response.json();

//       if (data.success) {
//         setUserStatus(data.data.status);
//         setStatusMessage(data.data.message);
//         setShowStatusModal(true);

//         // Save email for future reference
//         await AsyncStorage.setItem('userEmail', form.email);

//         // Handle different statuses
//         if (data.data.status === 'approved') {
//           // Navigate to Generate screen after a short delay
//           setTimeout(() => {
//             setShowStatusModal(false);
//             navigation.navigate('Generate');
//           }, 2000);
//         }
//       } else {
//         Alert.alert('Error', data.message || 'Failed to check status');
//       }
//     } catch (error) {
//       console.error('Status check error:', error);
//       Alert.alert('Error', 'Network error. Please try again.');
//     }
//   };
//   const isStep1Valid = () => {
//     return (
//       form.name.trim() && form.email.trim() && form.mobile.trim() && otpVerified
//     );
//   };

//   const isStep2Valid = () => {
//     return form.companyName.trim() && form.chapterId.trim();
//   };

//   const isStep3Valid = () => {
//     return true;
//   };

//   const isStep4Valid = () => {
//     return (
//       form.password.trim() &&
//       form.confirmPassword.trim() &&
//       form.password === form.confirmPassword
//     );
//   };

//   const handleChange = (key, value) => {
//     if (key === 'email' && otpVerified) {
//       setOtpVerified(false);
//       setOtpError('');
//       setOtpModal(false);
//       console.log('✅ Email changed after verification, OTP status reset');
//     }
//     setForm({ ...form, [key]: value });
//   };

//   const sendOtp = async () => {
//     if (!form.email.trim()) {
//       Alert.alert('Error', 'Please enter your email address first.');
//       return;
//     }
//     setOtpLoading(true);
//     setOtpError('');
//     try {
//       console.log('Sending OTP to', form.email);
//       const response = await fetch(`${BASE_URL}auth/send-otp`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({ email: form.email }),
//       });

//       const text = await response.text();
//       let data;
//       try {
//         data = JSON.parse(text);
//       } catch (parseError) {
//         console.warn('OTP response parse failed', parseError, text);
//         setOtpError('Failed to parse OTP response from server.');
//         return;
//       }

//       if (!response.ok) {
//         console.warn('OTP send failed', response.status, data);
//         setOtpError(data.message || `Server error ${response.status}`);
//         return;
//       }

//       if (data.success) {
//         Alert.alert('Success', data.message);
//         setOtpModal(true);
//       } else {
//         setOtpError(data.message || 'Failed to send OTP');
//       }
//     } catch (error) {
//       console.warn('OTP send exception', error);
//       setOtpError('Network error. Please try again.');
//     } finally {
//       setOtpLoading(false);
//     }
//   };
//   console.log('Form State:', form);
//   const verifyOtp = async () => {
//     if (!form.otp.trim()) {
//       Alert.alert('Error', 'Please enter the OTP.');
//       return;
//     }
//     setVerifyLoading(true);
//     setVerifyError('');
//     try {
//       const response = await fetch(`${BASE_URL}auth/verify-otp`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({ email: form.email, otp: form.otp }),
//       });
//       const data = await response.json();
//       if (data.success) {
//         // Save token to AsyncStorage
//         if (data.token || data.accessToken) {
//           const token = data.token || data.accessToken;
//           await AsyncStorage.setItem('accessToken', token);
//           console.log('✅ Token saved to AsyncStorage');
//         }

//         Alert.alert('Success', data.message);
//         setOtpVerified(true);
//         setOtpModal(false);
//         setForm({ ...form, otp: '' });

//         // Refetch chapters after OTP verification
//         setChaptersLoading(true);
//         setTimeout(() => fetchChapters(), 500);
//       } else {
//         setVerifyError(data.message || 'Failed to verify OTP');
//       }
//     } catch (error) {
//       setVerifyError('Network error. Please try again.');
//     } finally {
//       setVerifyLoading(false);
//     }
//   };

//   const pickImage = async () => {
//     try {
//       const result = await launchImageLibrary({
//         mediaType: 'photo',
//         quality: 0.7,
//       });

//       if (result.didCancel) {
//         return;
//       }

//       if (result.errorCode) {
//         Alert.alert('Error', result.errorMessage || 'Image selection failed.');
//         return;
//       }

//       if (result.assets && result.assets.length > 0) {
//         setLogo(result.assets[0]);
//       }
//     } catch (error) {
//       Alert.alert('Error', 'Unable to open image library. Please try again.');
//     }
//   };

//   const nextStep = () => {
//     if (step === 1 && !isStep1Valid()) {
//       Alert.alert(
//         'Error',
//         'Please verify your email with OTP before continuing.',
//       );
//       return;
//     }
//     if (step === 2 && !isStep2Valid()) {
//       Alert.alert(
//         'Error',
//         'Please fill in your company details and select a chapter.',
//       );
//       return;
//     }

//     Animated.timing(slideAnim, {
//       toValue: -width,
//       duration: 300,
//       useNativeDriver: true,
//     }).start(() => {
//       setStep(step + 1);
//       slideAnim.setValue(width);
//       Animated.timing(slideAnim, {
//         toValue: 0,
//         duration: 300,
//         useNativeDriver: true,
//       }).start();
//     });
//   };

//   const prevStep = () => {
//     Animated.timing(slideAnim, {
//       toValue: width,
//       duration: 300,
//       useNativeDriver: true,
//     }).start(() => {
//       setStep(step - 1);
//       slideAnim.setValue(-width);
//       Animated.timing(slideAnim, {
//         toValue: 0,
//         duration: 300,
//         useNativeDriver: true,
//       }).start();
//     });
//   };

//   return (
//     <ImageBackground
//       source={require('../Images/img.png')}
//       style={styles.container}
//       imageStyle={styles.backgroundImage}
//     >
//       <StatusBar
//         translucent
//         backgroundColor="transparent"
//         barStyle="light-content"
//       />

//       <Text style={styles.header}>Create Account</Text>

//       <Animated.View
//         style={[styles.card, { transform: [{ translateX: slideAnim }] }]}
//       >
//         {step === 1 && (
//           <>
//             <Text style={styles.title}>👤 Personal Details</Text>

//             <TextInput
//               placeholder="Full Name"
//               style={styles.input}
//               value={form.name}
//               onChangeText={v => handleChange('name', v)}
//             />

//             <TextInput
//               placeholder="Email Address"
//               style={styles.input}
//               value={form.email}
//               onChangeText={v => handleChange('email', v)}
//             />

//             {!otpVerified && (
//               <TouchableOpacity
//                 style={[styles.button, otpLoading && styles.disabledButton]}
//                 onPress={sendOtp}
//                 disabled={otpLoading}
//               >
//                 <Text style={styles.buttonText}>
//                   {otpLoading ? 'Sending OTP...' : 'Verify Email'}
//                 </Text>
//               </TouchableOpacity>
//             )}

//             {otpError ? <Text style={styles.error}>{otpError}</Text> : null}

//             {otpVerified && (
//               <Text style={styles.success}>✔ Email Verified</Text>
//             )}

//             <TextInput
//               placeholder="Mobile Number"
//               style={styles.input}
//               keyboardType="numeric"
//               value={form.mobile}
//               onChangeText={v => handleChange('mobile', v)}
//             />

//             <TouchableOpacity
//               style={[styles.button, !isStep1Valid() && styles.disabledButton]}
//               disabled={!isStep1Valid()}
//               onPress={nextStep}
//             >
//               <Text style={styles.buttonText}>Next →</Text>
//             </TouchableOpacity>
//           </>
//         )}

//         {step === 2 && (
//           <ScrollView showsVerticalScrollIndicator={false}>
//             <Text style={styles.title}>🏢 Business Details</Text>

//             <TextInput
//               placeholder="Company Name"
//               style={styles.input}
//               value={form.companyName}
//               onChangeText={v => handleChange('companyName', v)}
//             />

//             {/* 🔥 Logo Upload */}
//             <TouchableOpacity style={styles.upload} onPress={pickImage}>
//               <Text>{logo ? '✔ Logo Selected' : 'Upload Company Logo'}</Text>
//             </TouchableOpacity>

//             {logo?.uri ? (
//               <Image
//                 source={{ uri: logo.uri }}
//                 style={styles.logoPreview}
//                 resizeMode="contain"
//               />
//             ) : null}

//             {/* 🔥 Chapter Dropdown - Custom */}
//             {chaptersLoading ? (
//               <Text style={styles.loading}>Loading chapters...</Text>
//             ) : chaptersError ? (
//               <View style={styles.errorBox}>
//                 <Text style={styles.errorText}>⚠️ {chaptersError}</Text>
//                 <TouchableOpacity
//                   style={styles.retryButton}
//                   onPress={fetchChapters}
//                 >
//                   <Text style={styles.buttonText}>Retry</Text>
//                 </TouchableOpacity>
//               </View>
//             ) : (
//               <>
//                 <TouchableOpacity
//                   style={styles.dropdownButton}
//                   onPress={() => setChapterDropdownVisible(true)}
//                 >
//                   <Text style={styles.dropdownButtonText}>
//                     {form.chapterId
//                       ? chapters.find(ch => ch._id === form.chapterId)?.name ||
//                         'Select Chapter'
//                       : 'Select Chapter'}
//                   </Text>
//                 </TouchableOpacity>

//                 {/* Chapter Selection Modal */}
//                 <Modal
//                   visible={chapterDropdownVisible}
//                   transparent
//                   animationType="fade"
//                 >
//                   <View style={styles.dropdownOverlay}>
//                     <View style={styles.dropdownContent}>
//                       <Text style={styles.dropdownTitle}>Select a Chapter</Text>

//                       <ScrollView style={{ maxHeight: 300 }}>
//                         {chapters && chapters.length > 0 ? (
//                           chapters.map(ch => (
//                             <TouchableOpacity
//                               key={ch._id}
//                               style={[
//                                 styles.dropdownItem,
//                                 form.chapterId === ch._id &&
//                                   styles.dropdownItemSelected,
//                               ]}
//                               onPress={() => {
//                                 handleChange('chapterId', ch._id);
//                                 setChapterDropdownVisible(false);
//                               }}
//                             >
//                               <Text
//                                 style={[
//                                   styles.dropdownItemText,
//                                   form.chapterId === ch._id &&
//                                     styles.dropdownItemTextSelected,
//                                 ]}
//                               >
//                                 {ch.name} - {ch.city}
//                               </Text>
//                             </TouchableOpacity>
//                           ))
//                         ) : (
//                           <Text style={styles.noChapers}>
//                             No chapters available
//                           </Text>
//                         )}
//                       </ScrollView>

//                       <TouchableOpacity
//                         style={styles.dropdownClose}
//                         onPress={() => setChapterDropdownVisible(false)}
//                       >
//                         <Text style={styles.buttonText}>Close</Text>
//                       </TouchableOpacity>
//                     </View>
//                   </View>
//                 </Modal>
//               </>
//             )}

//             <View style={styles.row}>
//               <TouchableOpacity style={styles.back} onPress={prevStep}>
//                 <Text style={styles.backText}>Back</Text>
//               </TouchableOpacity>

//               <TouchableOpacity
//                 style={[
//                   styles.button,
//                   !isStep2Valid() && styles.disabledButton,
//                 ]}
//                 disabled={!isStep2Valid()}
//                 onPress={nextStep}
//               >
//                 <Text style={styles.buttonText}>Next</Text>
//               </TouchableOpacity>
//             </View>
//           </ScrollView>
//         )}

//         {/* STEP 3 */}
//         {step === 3 && (
//           <>
//             <Text style={styles.title}>💳 Payment</Text>

//             <Text style={styles.confirmationText}>
//               Payment details will be collected after registration approval.
//             </Text>

//             <View style={styles.row}>
//               <TouchableOpacity style={styles.back} onPress={prevStep}>
//                 <Text style={styles.backText}>Back</Text>
//               </TouchableOpacity>

//               <TouchableOpacity
//                 style={[
//                   styles.button,
//                   !isStep3Valid() && styles.disabledButton,
//                 ]}
//                 disabled={!isStep3Valid()}
//                 onPress={nextStep}
//               >
//                 <Text style={styles.buttonText}>Next</Text>
//               </TouchableOpacity>
//             </View>
//           </>
//         )}

//         {/* STEP 4 */}
//         {step === 4 && (
//           <>
//             <Text style={styles.title}>🔐 Account Setup</Text>

//             <View style={styles.inputWithIcon}>
//               <TextInput
//                 placeholder="Password"
//                 secureTextEntry={!showPassword}
//                 style={styles.inputWithIconInput}
//                 value={form.password}
//                 onChangeText={v => handleChange('password', v)}
//                 autoCapitalize="none"
//               />
//               <TouchableOpacity
//                 style={styles.eyeButton}
//                 onPress={() => setShowPassword(prev => !prev)}
//               >
//                 <Text style={styles.eyeIcon}>{showPassword ? '🙈' : '👁️'}</Text>
//               </TouchableOpacity>
//             </View>

//             <View style={styles.inputWithIcon}>
//               <TextInput
//                 placeholder="Confirm Password"
//                 secureTextEntry={!showConfirmPassword}
//                 style={styles.inputWithIconInput}
//                 value={form.confirmPassword}
//                 onChangeText={v => handleChange('confirmPassword', v)}
//                 autoCapitalize="none"
//               />
//               <TouchableOpacity
//                 style={styles.eyeButton}
//                 onPress={() => setShowConfirmPassword(prev => !prev)}
//               >
//                 <Text style={styles.eyeIcon}>
//                   {showConfirmPassword ? '🙈' : '👁️'}
//                 </Text>
//               </TouchableOpacity>
//             </View>

//             {form.password &&
//               form.confirmPassword &&
//               form.password !== form.confirmPassword && (
//                 <Text style={styles.error}>❌ Passwords don't match</Text>
//               )}
//             {isStep4Valid() && (
//               <Text style={styles.success}>✅ Passwords match</Text>
//             )}

//             <View style={styles.row}>
//               <TouchableOpacity style={styles.back} onPress={prevStep}>
//                 <Text style={styles.backText}>Back</Text>
//               </TouchableOpacity>

//               <TouchableOpacity
//                 style={[
//                   styles.button,
//                   (!isStep4Valid() || registerLoading) && styles.disabledButton,
//                 ]}
//                 disabled={!isStep4Valid() || registerLoading}
//                 onPress={handleRegistration}
//               >
//                 <Text style={styles.buttonText}>
//                   {registerLoading ? 'Registering...' : 'Register'}
//                 </Text>
//               </TouchableOpacity>
//             </View>
//           </>
//         )}
//       </Animated.View>

//       {/* OTP MODAL */}
//       <Modal visible={otpModal} transparent>
//         <View style={styles.modal}>
//           <View style={styles.modalBox}>
//             <Text>Enter OTP</Text>

//             <TextInput
//               style={styles.input}
//               value={form.otp}
//               onChangeText={v => handleChange('otp', v)}
//             />

//             <TouchableOpacity
//               style={[styles.button, verifyLoading && styles.disabledButton]}
//               onPress={verifyOtp}
//               disabled={verifyLoading}
//             >
//               <Text style={styles.buttonText}>
//                 {verifyLoading ? 'Verifying...' : 'Verify'}
//               </Text>
//             </TouchableOpacity>

//             {verifyError ? (
//               <Text style={styles.error}>{verifyError}</Text>
//             ) : null}
//           </View>
//         </View>
//       </Modal>

//       {/* STATUS MODAL */}
//       <Modal visible={showStatusModal} transparent>
//         <View style={styles.modal}>
//           <View style={styles.modalBox}>
//             <Text style={styles.modalTitle}>
//               {userStatus === 'pending' && '⏳ Account Status'}
//               {userStatus === 'approved' && '✅ Account Approved'}
//               {userStatus === 'rejected' && '❌ Account Rejected'}
//             </Text>

//             <Text style={styles.statusMessage}>{statusMessage}</Text>

//             {userStatus === 'approved' && (
//               <View style={styles.statusActions}>
//                 <TouchableOpacity
//                   style={styles.button}
//                   onPress={() => {
//                     setShowStatusModal(false);
//                     navigation.navigate('Generate');
//                   }}
//                 >
//                   <Text style={styles.buttonText}>Go to Generate Screen</Text>
//                 </TouchableOpacity>

//                 <TouchableOpacity
//                   style={[styles.button, styles.websiteButton]}
//                   onPress={() => {
//                     const websiteUrl = 'http://192.168.1.25:5000';
//                     Linking.openURL(websiteUrl).catch(err =>
//                       console.error('Error opening URL:', err),
//                     );
//                   }}
//                 >
//                   <Text style={styles.buttonText}>Visit Website</Text>
//                 </TouchableOpacity>
//               </View>
//             )}

//             {userStatus !== 'approved' && (
//               <TouchableOpacity
//                 style={styles.button}
//                 onPress={() => setShowStatusModal(false)}
//               >
//                 <Text style={styles.buttonText}>Close</Text>
//               </TouchableOpacity>
//             )}
//           </View>
//         </View>
//       </Modal>
//     </ImageBackground>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     justifyContent: 'center',
//     padding: 20,
//     backgroundColor: '#e8f4ef',
//   },

//   backgroundImage: {
//     opacity: 0.16,
//   },

//   header: {
//     color: '#ffffff',
//     fontSize: 26,
//     textAlign: 'center',
//     marginBottom: 24,
//     fontWeight: '800',
//     letterSpacing: 0.3,
//   },

//   card: {
//     backgroundColor: 'rgba(255,255,255,0.95)',
//     borderRadius: 28,
//     padding: 24,
//     shadowColor: '#0B3D2E',
//     shadowOffset: { width: 0, height: 12 },
//     shadowOpacity: 0.12,
//     shadowRadius: 24,
//     elevation: 10,
//     borderWidth: 1,
//     borderColor: 'rgba(11,61,46,0.08)',
//   },

//   title: {
//     fontWeight: '800',
//     fontSize: 20,
//     marginBottom: 14,
//     color: '#0B3D2E',
//   },

//   input: {
//     borderWidth: 1,
//     borderColor: '#cde2d7',
//     backgroundColor: '#f6fbf8',
//     padding: 14,
//     borderRadius: 14,
//     marginTop: 12,
//     color: '#122620',
//   },

//   button: {
//     backgroundColor: '#0B3D2E',
//     padding: 16,
//     borderRadius: 14,
//     marginTop: 20,
//     alignItems: 'center',
//     shadowColor: '#0B3D2E',
//     shadowOffset: { width: 0, height: 10 },
//     shadowOpacity: 0.18,
//     shadowRadius: 18,
//     elevation: 6,
//   },

//   disabledButton: {
//     backgroundColor: '#b8c7be',
//     opacity: 0.7,
//   },

//   back: {
//     backgroundColor: '#ffffff',
//     borderWidth: 1,
//     borderColor: '#0B3D2E',
//     padding: 14,
//     borderRadius: 14,
//     marginTop: 20,
//     marginRight: 10,
//     alignItems: 'center',
//   },

//   row: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//   },

//   buttonText: {
//     color: '#fff',
//     fontWeight: 'bold',
//     fontSize: 15,
//     letterSpacing: 0.2,
//   },

//   backText: {
//     color: '#0B3D2E',
//     fontWeight: 'bold',
//     fontSize: 15,
//   },

//   upload: {
//     borderWidth: 1,
//     borderColor: '#cde2d7',
//     backgroundColor: '#fbfdfb',
//     padding: 15,
//     borderRadius: 14,
//     marginTop: 12,
//     alignItems: 'center',
//   },

//   success: {
//     color: 'green',
//     marginTop: 10,
//   },

//   error: {
//     color: 'red',
//     marginTop: 5,
//     fontSize: 12,
//   },

//   modal: {
//     flex: 1,
//     justifyContent: 'center',
//     backgroundColor: '#00000088',
//     padding: 20,
//   },

//   modalBox: {
//     backgroundColor: '#fff',
//     padding: 20,
//     borderRadius: 20,
//   },

//   modalTitle: {
//     fontSize: 20,
//     fontWeight: 'bold',
//     textAlign: 'center',
//     marginBottom: 15,
//     color: '#0B3D2E',
//   },

//   statusMessage: {
//     fontSize: 16,
//     textAlign: 'center',
//     marginBottom: 20,
//     color: '#333',
//     lineHeight: 24,
//   },

//   statusActions: {
//     gap: 10,
//   },

//   websiteButton: {
//     backgroundColor: '#28a745',
//   },
//   chapterContainer: {
//     marginTop: 10,
//   },
//   chapterLabel: {
//     fontSize: 16,
//     fontWeight: 'bold',
//     marginBottom: 10,
//     color: '#0B3D2E',
//   },
//   chapterOption: {
//     borderWidth: 1,
//     borderColor: '#ddd',
//     padding: 12,
//     borderRadius: 10,
//     marginBottom: 8,
//   },
//   selectedChapter: {
//     borderColor: '#0B3D2E',
//     backgroundColor: '#f0f8f0',
//   },
//   chapterText: {
//     fontSize: 14,
//   },
//   loading: {
//     textAlign: 'center',
//     color: '#666',
//     marginTop: 10,
//   },
//   confirmationText: {
//     textAlign: 'center',
//     color: '#666',
//     fontSize: 16,
//     marginTop: 20,
//     marginBottom: 20,
//   },

//   logoPreview: {
//     width: '100%',
//     height: 120,
//     marginTop: 12,
//     borderRadius: 10,
//   },
//   dropdownButton: {
//     borderWidth: 1,
//     borderColor: '#ddd',
//     borderRadius: 10,
//     marginTop: 10,
//     backgroundColor: '#fff',
//     padding: 14,
//   },
//   dropdownButtonText: {
//     fontSize: 16,
//     color: '#333',
//   },
//   dropdownOverlay: {
//     flex: 1,
//     backgroundColor: '#00000080',
//     justifyContent: 'center',
//     alignItems: 'center',
//     padding: 20,
//   },
//   dropdownContent: {
//     backgroundColor: '#fff',
//     borderRadius: 12,
//     maxHeight: '70%',
//     width: '100%',
//     paddingBottom: 10,
//   },
//   dropdownTitle: {
//     fontSize: 18,
//     fontWeight: 'bold',
//     padding: 15,
//     color: '#0B3D2E',
//     borderBottomWidth: 1,
//     borderBottomColor: '#ddd',
//   },
//   dropdownItem: {
//     padding: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: '#f0f0f0',
//   },
//   dropdownItemSelected: {
//     backgroundColor: '#f0f8f0',
//     borderLeftWidth: 4,
//     borderLeftColor: '#0B3D2E',
//   },
//   dropdownItemText: {
//     fontSize: 15,
//     color: '#333',
//   },
//   dropdownItemTextSelected: {
//     color: '#0B3D2E',
//     fontWeight: 'bold',
//   },
//   dropdownClose: {
//     backgroundColor: '#0B3D2E',
//     padding: 12,
//     borderRadius: 10,
//     margin: 10,
//     alignItems: 'center',
//   },
//   inputWithIcon: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     borderWidth: 1,
//     borderColor: '#ddd',
//     borderRadius: 10,
//     marginTop: 10,
//     paddingHorizontal: 12,
//     backgroundColor: '#fff',
//   },
//   inputWithIconInput: {
//     flex: 1,
//     paddingVertical: 12,
//   },
//   eyeButton: {
//     padding: 8,
//   },
//   eyeIcon: {
//     fontSize: 18,
//     color: '#555',
//   },
//   noChapers: {
//     textAlign: 'center',
//     color: '#999',
//     padding: 20,
//   },
//   errorBox: {
//     backgroundColor: '#ffe6e6',
//     borderWidth: 1,
//     borderColor: '#ff6b6b',
//     borderRadius: 10,
//     padding: 12,
//     marginTop: 10,
//   },
//   errorText: {
//     color: '#c92a2a',
//     fontSize: 14,
//     marginBottom: 10,
//   },
//   retryButton: {
//     backgroundColor: '#ff6b6b',
//     padding: 10,
//     borderRadius: 8,
//     alignItems: 'center',
//   },
// });

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ImageBackground,
  Animated,
  Dimensions,
  Modal,
  Alert,
  ScrollView,
  FlatList,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASE_URL } from '@env';
const API_URL = BASE_URL || 'http://192.168.1.25:5000/api/';
import { launchImageLibrary } from 'react-native-image-picker';
import { Image } from 'react-native';
import { Linking } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

const { width } = Dimensions.get('window');

export default function RegisterScreen({ navigation }) {
  const [step, setStep] = useState(1);
  const [paymentImage, setPaymentImage] = useState(null);
  const slideAnim = useRef(new Animated.Value(0)).current;

  const [form, setForm] = useState({
    name: '',
    email: '',
    mobile: '',
    otp: '',
    companyName: '',
    chapterId: '',
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [chapters, setChapters] = useState([]);
  const [loading, setLoading] = useState(false);
  const [chaptersLoading, setChaptersLoading] = useState(true);
  const [chaptersError, setChaptersError] = useState('');
  const [logo, setLogo] = useState(null);

  const [otpModal, setOtpModal] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpError, setOtpError] = useState('');
  const [otpSuccessMessage, setOtpSuccessMessage] = useState('');
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [verifyError, setVerifyError] = useState('');
  const [chapterDropdownVisible, setChapterDropdownVisible] = useState(false);

  const [registerLoading, setRegisterLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [userStatus, setUserStatus] = useState(null);

  const LOCAL_CHAPTERS = [
    { _id: '1', name: 'Mumbai Chapter', city: 'Mumbai' },
    { _id: '2', name: 'Bangalore Chapter', city: 'Bangalore' },
    { _id: '3', name: 'Delhi Chapter', city: 'Delhi' },
    { _id: '4', name: 'Pune Chapter', city: 'Pune' },
    { _id: '5', name: 'Hyderabad Chapter', city: 'Hyderabad' },
  ];

  const saveTokens = async (accessToken, refreshToken) => {
    if (accessToken) {
      await AsyncStorage.setItem('accessToken', accessToken);
    }
    if (refreshToken) {
      await AsyncStorage.setItem('refreshToken', refreshToken);
    }
  };

  const getAuthHeaders = async () => {
    const accessToken = await AsyncStorage.getItem('accessToken');
    const headers = {};
    if (accessToken) {
      headers.Authorization = `Bearer ${accessToken}`;
    }
    return headers;
  };

  const refreshAccessToken = async () => {
    try {
      const refreshToken = await AsyncStorage.getItem('refreshToken');
      if (!refreshToken) {
        console.log('No refresh token available');
        return false;
      }

      const response = await fetch(`${BASE_URL}auth/refresh-token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken }),
      });

      const data = await response.json();
      if (response.ok && data.success && data.data?.accessToken) {
        await saveTokens(data.data.accessToken, data.data.refreshToken);
        console.log('✅ Access token refreshed successfully');
        return true;
      }

      console.log('Unable to refresh token:', data.message || response.status);
      return false;
    } catch (error) {
      console.log('Refresh token error:', error.message);
      return false;
    }
  };

  useEffect(() => {
    initializeApp();
  }, []);

  useEffect(() => {
    console.log('otpModal state changed:', otpModal);
  }, [otpModal]);

  useEffect(() => {
    console.log('Chapters state updated:', chapters);
    console.log('Chapters count:', chapters.length);
  }, [chapters]);

  const initializeApp = async () => {
    try {
      console.log('Initializing app and fetching chapters...');
      await fetchChapters();
      console.log('Chapters initialized');
    } catch (error) {
      console.log('Error initializing chapters:', error);
      setChaptersLoading(false);
      setChaptersError('Unable to load chapter list');
      setChapters(LOCAL_CHAPTERS);
    }
  };

  const fetchChapters = async () => {
    try {
      setChaptersLoading(true);
      setChaptersError('');

      const headers = await getAuthHeaders();
      if (!headers.Authorization) {
        console.log(
          'No auth token found for chapter fetch, loading local fallback chapters',
        );
        setChaptersError(
          'Please verify email first to load chapters from backend.',
        );
        setChapters(LOCAL_CHAPTERS);
        return;
      }

      console.log('Fetching chapters from:', `${API_URL}admin/chapters`);

      const response = await fetch(`${API_URL}admin/chapters`, {
        method: 'GET',
        headers,
      });

      console.log('Chapters response status:', response.status);

      const data = await response.json();

      console.log('Chapters data:', data);

      if (response.status === 401) {
        console.log('Unauthorized fetching backend chapters');
        setChaptersError(
          'Auth token invalid or expired. Please verify email again.',
        );
        setChapters(LOCAL_CHAPTERS);
      } else if (data.success && data.data && data.data.length > 0) {
        console.log('Chapters loaded successfully:', data.data);
        setChapters(data.data);
        setChaptersError('');
      } else {
        console.log('Error fetching chapters or empty response:', data.message);
        setChaptersError('Unable to load chapter list');
        setChapters(LOCAL_CHAPTERS);
      }
    } catch (error) {
      console.log('Error fetching chapters:', error.message);
      console.log('Error details:', error);
      setChaptersError('Unable to load chapter list. Using local chapters.');
      setChapters(LOCAL_CHAPTERS);
    } finally {
      setChaptersLoading(false);
    }
  };

  const handleRegistration = async () => {
    setLoading(true);

    try {
      const formData = new FormData();

      formData.append('name', form.name);
      formData.append('email', form.email);
      formData.append('mobile', form.mobile);
      formData.append('password', form.password);
      formData.append('companyName', form.companyName);
      formData.append('chapterId', form.chapterId);

      if (logo) {
        const logoUri = logo.uri;
        const logoName = logo.fileName || `logo_${Date.now()}.jpg`;
        const logoType = logo.type || 'image/jpeg';

        formData.append('companyLogo', {
          uri: logoUri,
          name: logoName,
          type: logoType,
        });
      }

      if (paymentImage) {
        const paymentUri = paymentImage.uri;
        const paymentName =
          paymentImage.fileName || `payment_${Date.now()}.jpg`;
        const paymentType = paymentImage.type || 'image/jpeg';

        formData.append('paymentProof', {
          uri: paymentUri,
          name: paymentName,
          type: paymentType,
        });
      }

      console.log('Submitting registration with data:', {
        name: form.name,
        email: form.email,
        mobile: form.mobile,
        companyName: form.companyName,
        chapterId: form.chapterId,
        hasLogo: !!logo,
        hasPayment: !!paymentImage,
      });

      const response = await fetch(`${BASE_URL}auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        body: formData,
      });

      const data = await response.json();
      console.log('Registration response:', response.status, data);

      if (data.success) {
        console.log('REGISTER RESPONSE:', data);

        const userId = data.data?._id || data.data?.id;
        const userStatus = data.data?.status || 'pending';

        if (userId) {
          await AsyncStorage.setItem('userId', userId);
          console.log('Saved UserId:', userId);
        } else {
          console.log('❌ UserId not found in response');
        }

        await AsyncStorage.setItem('userStatus', userStatus);
        await AsyncStorage.setItem('userEmail', form.email);

        Alert.alert('Success', data.message || 'Registration successful!');
        navigation.navigate('Status');
      } else if (data.message === 'Email already registered') {
        console.log('User already exists, fetching status...');

        try {
          const statusResponse = await fetch(`${BASE_URL}auth/check-status`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: form.email }),
          });

          const statusData = await statusResponse.json();
          console.log('Status API response:', statusData);

          if (statusData.success) {
            const userId = statusData.data?._id || statusData.data?.id;
            const userStatus = statusData.data?.status || 'pending';

            if (userId) {
              await AsyncStorage.setItem('userId', userId);
              console.log('Saved existing UserId:', userId);
            }

            await AsyncStorage.setItem('userStatus', userStatus);
            await AsyncStorage.setItem('userEmail', form.email);

            navigation.navigate('Status');
          } else {
            Alert.alert('Error', statusData.message || 'Failed to fetch status');
          }
        } catch (error) {
          console.log('Status fetch error:', error);
          Alert.alert('Error', 'Unable to fetch user status');
        }
      } else {
        Alert.alert(
          'Registration Failed',
          data.message || 'Something went wrong',
        );
      }
    } catch (error) {
      console.error('Registration error:', error);
      Alert.alert('Error', 'Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  const isStep1Valid = () => {
    return (
      form.name.trim() && form.email.trim() && form.mobile.trim() && otpVerified
    );
  };

  const isStep2Valid = () => {
    return form.companyName.trim() && form.chapterId.trim();
  };

  const isStep3Valid = () => {
    return true;
  };

  const isStep4Valid = () => {
    return (
      form.password.trim() &&
      form.confirmPassword.trim() &&
      form.password === form.confirmPassword
    );
  };

  const handleChange = (key, value) => {
    if (key === 'email' && otpVerified) {
      setOtpVerified(false);
      setOtpError('');
      setOtpModal(false);
      console.log('✅ Email changed after verification, OTP status reset');
    }
    setForm({ ...form, [key]: value });
  };

  const sendOtp = async () => {
    if (!form.email.trim()) {
      Alert.alert('Error', 'Please enter your email address first.');
      return;
    }
    setOtpLoading(true);
    setOtpError('');
    setOtpSuccessMessage('');
    try {
      console.log('Sending OTP to', form.email);
      const response = await fetch(`${API_URL}auth/send-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: form.email }),
      });

      const data = await response.json();
      console.log('OTP send response', response.status, data);

      if (!response.ok) {
        console.warn('OTP send failed', response.status, data);
        setOtpError(data.message || `Server error ${response.status}`);
        return;
      }

      if (data.success) {
        console.log('Setting OTP modal to true');
        setOtpSuccessMessage(data.message || 'OTP sent successfully');
        setOtpModal(true);
        console.log('OTP modal state opened');
        // Add a simple alert to confirm the modal should be visible
        setTimeout(() => {
          console.log('Modal should be visible now, otpModal state:', otpModal);
        }, 100);
      } else {
        setOtpError(data.message || 'Failed to send OTP');
      }
    } catch (error) {
      console.warn('OTP send exception', error);
      setOtpError('Network error. Please try again.');
    } finally {
      setOtpLoading(false);
    }
  };
  console.log('Form State:', form);
  const verifyOtp = async () => {
    if (!form.otp.trim()) {
      Alert.alert('Error', 'Please enter the OTP.');
      return;
    }
    setVerifyLoading(true);
    setVerifyError('');
    try {
      const response = await fetch(`${API_URL}auth/verify-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: form.email, otp: form.otp }),
      });
      const data = await response.json();
      if (data.success) {
        // Save token to AsyncStorage
        if (data.token || data.accessToken) {
          const token = data.token || data.accessToken;
          await AsyncStorage.setItem('accessToken', token);
          console.log('✅ Token saved to AsyncStorage');
        }

        // Save userId if available
        if (data.userId || data.data?._id || data.data?.id) {
          const userId = data.userId || data.data?._id || data.data?.id;
          await AsyncStorage.setItem('userId', userId);
          console.log('✅ UserId saved to AsyncStorage');
        }

        Alert.alert('Success', data.message);
        setOtpVerified(true);
        setOtpModal(false);
        setForm({ ...form, otp: '' });

        // Refetch chapters after OTP verification
        setChaptersLoading(true);
        setTimeout(() => fetchChapters(), 500);
      } else {
        setVerifyError(data.message || 'Failed to verify OTP');
      }
    } catch (error) {
      setVerifyError('Network error. Please try again.');
    } finally {
      setVerifyLoading(false);
    }
  };

  const pickImage = async () => {
    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        quality: 0.7,
      });

      if (result.didCancel) {
        return;
      }

      if (result.errorCode) {
        Alert.alert('Error', result.errorMessage || 'Image selection failed.');
        return;
      }

      if (result.assets && result.assets.length > 0) {
        setLogo(result.assets[0]);
      }
    } catch (error) {
      Alert.alert('Error', 'Unable to open image library. Please try again.');
    }
  };

  const nextStep = () => {
    if (step === 1 && !isStep1Valid()) {
      Alert.alert(
        'Error',
        'Please verify your email with OTP before continuing.',
      );
      return;
    }
    if (step === 2 && !isStep2Valid()) {
      Alert.alert(
        'Error',
        'Please fill in your company details and select a chapter.',
      );
      return;
    }

    Animated.timing(slideAnim, {
      toValue: -width,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setStep(step + 1);
      slideAnim.setValue(width);
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    });
  };

  const prevStep = () => {
    Animated.timing(slideAnim, {
      toValue: width,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setStep(step - 1);
      slideAnim.setValue(-width);
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    });
  };
  // Open UPI apps
  const openUPIApp = app => {
    let url = '';

    switch (app) {
      case 'gpay':
        url = 'tez://';
        break;
      case 'phonepe':
        url = 'phonepe://';
        break;
      case 'paytm':
        url = 'paytmmp://';
        break;
    }

    Linking.openURL(url).catch(() => Alert.alert('App not installed'));
  };

  // Upload Screenshot
  const pickPaymentImage = async () => {
    const result = await launchImageLibrary({
      mediaType: 'photo',
    });

    if (result.assets && result.assets.length > 0) {
      setPaymentImage(result.assets[0]);
    }
  };

  return (
    <ImageBackground
      source={require('../Images/img.png')}
      style={styles.container}
      imageStyle={styles.backgroundImage}
    >
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />

      <Text style={styles.header}>Create Account</Text>

      <Animated.View
        style={[styles.card, { transform: [{ translateX: slideAnim }] }]}
      >
        {step === 1 && (
          <>
            <Text style={styles.title}>👤 Personal Details</Text>

            <TextInput
              placeholder="Full Name"
              style={styles.input}
              value={form.name}
              onChangeText={v => handleChange('name', v)}
            />

            <TextInput
              placeholder="Email Address"
              style={styles.input}
              value={form.email}
              onChangeText={v => handleChange('email', v)}
            />

            {!otpVerified && (
              <TouchableOpacity
                style={[styles.button, otpLoading && styles.disabledButton]}
                onPress={sendOtp}
                disabled={otpLoading}
              >
                <Text style={styles.buttonText}>
                  {otpLoading ? 'Sending OTP...' : 'Verify Email'}
                </Text>
              </TouchableOpacity>
            )}

            {otpError ? <Text style={styles.error}>{otpError}</Text> : null}

            {otpVerified && (
              <Text style={styles.success}>✔ Email Verified</Text>
            )}

            <TextInput
              placeholder="Mobile Number"
              style={styles.input}
              keyboardType="numeric"
              value={form.mobile}
              onChangeText={v => handleChange('mobile', v)}
            />

            <TouchableOpacity
              style={[styles.button, !isStep1Valid() && styles.disabledButton]}
              disabled={!isStep1Valid()}
              onPress={nextStep}
            >
              <Text style={styles.buttonText}>Next →</Text>
            </TouchableOpacity>
          </>
        )}

        {step === 2 && (
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.title}>🏢 Business Details</Text>

            <TextInput
              placeholder="Company Name"
              style={styles.input}
              value={form.companyName}
              onChangeText={v => handleChange('companyName', v)}
            />

            <TouchableOpacity style={styles.upload} onPress={pickImage}>
              <Text>
                {logo ? '✔ Logo Selected' : 'Upload Company Logo (optional)'}
              </Text>
            </TouchableOpacity>

            {logo?.uri ? (
              <Image
                source={{ uri: logo.uri }}
                style={styles.logoPreview}
                resizeMode="contain"
              />
            ) : null}

            {chaptersLoading ? (
              <Text style={styles.loading}>Loading chapters...</Text>
            ) : chaptersError ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>⚠️ {chaptersError}</Text>
                <TouchableOpacity
                  style={styles.retryButton}
                  onPress={fetchChapters}
                >
                  <Text style={styles.buttonText}>Retry</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <>
                <TouchableOpacity
                  style={styles.dropdownButton}
                  onPress={() => {
                    console.log('Select Chapter button pressed');
                    console.log('Chapters available:', chapters);
                    setChapterDropdownVisible(true);
                  }}
                >
                  <Text style={styles.dropdownButtonText}>
                    {form.chapterId
                      ? chapters.find(ch => ch._id === form.chapterId)?.name ||
                        'Select Chapter'
                      : 'Select Chapter'}
                  </Text>
                </TouchableOpacity>

                {chapterDropdownVisible && (
                  <View style={styles.dropdownPanel}>
                    <Text style={styles.dropdownTitle}>Select a Chapter</Text>
                    <ScrollView style={styles.dropdownScroll}>
                      {chapters && chapters.length > 0 ? (
                        chapters.map(ch => (
                          <TouchableOpacity
                            key={ch._id}
                            style={[
                              styles.dropdownItem,
                              form.chapterId === ch._id &&
                                styles.dropdownItemSelected,
                            ]}
                            onPress={() => {
                              handleChange('chapterId', ch._id);
                              setChapterDropdownVisible(false);
                            }}
                          >
                            <Text
                              style={[
                                styles.dropdownItemText,
                                form.chapterId === ch._id &&
                                  styles.dropdownItemTextSelected,
                              ]}
                            >
                              {ch.name} - {ch.city}
                            </Text>
                          </TouchableOpacity>
                        ))
                      ) : (
                        <Text style={styles.noChapers}>
                          No chapters available
                        </Text>
                      )}
                    </ScrollView>
                    <TouchableOpacity
                      style={styles.dropdownClose}
                      onPress={() => setChapterDropdownVisible(false)}
                    >
                      <Text style={styles.buttonText}>Close</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </>
            )}

            <View style={styles.row}>
              <TouchableOpacity style={styles.back} onPress={prevStep}>
                <Text style={styles.backText}>Back</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.button,
                  !isStep2Valid() && styles.disabledButton,
                ]}
                disabled={!isStep2Valid()}
                onPress={nextStep}
              >
                <Text style={styles.buttonText}>Next</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        )}

        {/* STEP 3 */}
        {step === 4 && (
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.title}>💳 Complete Payment</Text>

            {/* 🔥 QR CODE */}
            <Text style={styles.label}>Scan & Pay</Text>

            <Image
              source={require('../Images/scanner.png')}
              style={styles.qrImage}
            />

            {/* 🔥 UPI APPS */}
            <Text style={styles.label}>Pay using UPI Apps</Text>

            <View style={styles.upiContainer}>
              <TouchableOpacity onPress={() => openUPIApp('gpay')}>
                <Image
                  source={require('../Images/gpay.png')}
                  style={styles.upiIcon}
                />
              </TouchableOpacity>

              <TouchableOpacity onPress={() => openUPIApp('phonepe')}>
                <Image
                  source={require('../Images/phonepay.png')}
                  style={styles.upiIcon}
                />
              </TouchableOpacity>

              <TouchableOpacity onPress={() => openUPIApp('paytm')}>
                <Image
                  source={require('../Images/paytm.png')}
                  style={styles.upiIcon}
                />
              </TouchableOpacity>
            </View>

            {/* 🔥 Upload Screenshot */}
            <Text style={styles.label}>
              Upload Payment Screenshot (optional)
            </Text>

            <TouchableOpacity style={styles.upload} onPress={pickPaymentImage}>
              <Text>
                {paymentImage
                  ? '✔ Screenshot Selected'
                  : 'Upload Screenshot (optional)'}
              </Text>
            </TouchableOpacity>

            {paymentImage?.uri && (
              <Image
                source={{ uri: paymentImage.uri }}
                style={styles.paymentPreview}
              />
            )}

            {/* BUTTONS */}
            <View style={styles.row}>
              <TouchableOpacity style={styles.back} onPress={prevStep}>
                <Text style={styles.backText}>Back</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.button}
                onPress={handleRegistration}
              >
                <Text style={styles.buttonText}>Register</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        )}

        {/* STEP 4 */}
        {step === 3 && (
          <>
            <Text style={styles.title}>🔐 Account Setup</Text>

            <View style={styles.inputWithIcon}>
              <TextInput
                placeholder="Password"
                secureTextEntry={!showPassword}
                style={styles.inputWithIconInput}
                value={form.password}
                onChangeText={v => handleChange('password', v)}
                autoCapitalize="none"
              />
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={() => setShowPassword(prev => !prev)}
              >
                <Icon
                  name={showPassword ? 'eye-off' : 'eye'}
                  size={20}
                  color="#000"
                />
              </TouchableOpacity>
            </View>

            <View style={styles.inputWithIcon}>
              <TextInput
                placeholder="Confirm Password"
                secureTextEntry={!showConfirmPassword}
                style={styles.inputWithIconInput}
                value={form.confirmPassword}
                onChangeText={v => handleChange('confirmPassword', v)}
                autoCapitalize="none"
              />
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={() => setShowConfirmPassword(prev => !prev)}
              >
                <Icon
                  name={showConfirmPassword ? 'eye-off' : 'eye'}
                  size={20}
                  color="#000"
                />
              </TouchableOpacity>
            </View>

            {form.password &&
              form.confirmPassword &&
              form.password !== form.confirmPassword && (
                <Text style={styles.error}>❌ Passwords don't match</Text>
              )}
            {isStep4Valid() && (
              <Text style={styles.success}>✅ Passwords match</Text>
            )}

            <View style={styles.row}>
              <TouchableOpacity style={styles.back} onPress={prevStep}>
                <Text style={styles.backText}>Back</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.button,
                  !isStep4Valid() && styles.disabledButton,
                ]}
                disabled={!isStep4Valid()}
                onPress={nextStep}
              >
                <Text style={styles.buttonText}>Next</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </Animated.View>

      {/* OTP MODAL */}
      {otpModal && (
        <View style={styles.modal}>
          <View style={styles.modalBox}>
            <TouchableOpacity
              style={{ alignSelf: 'flex-end', marginBottom: 10 }}
              onPress={() => setOtpModal(false)}
            >
              <Text style={{ fontSize: 24, color: '#666' }}>×</Text>
            </TouchableOpacity>

            <Text style={{ fontSize: 18, fontWeight: 'bold' }}>Enter OTP</Text>

            {otpSuccessMessage ? (
              <Text style={styles.success}>{otpSuccessMessage}</Text>
            ) : null}

            <TextInput
              style={styles.input}
              value={form.otp}
              onChangeText={v => handleChange('otp', v)}
              keyboardType="numeric"
              placeholder="Enter OTP"
            />

            <TouchableOpacity style={styles.button} onPress={verifyOtp}>
              <Text style={styles.buttonText}>Verify</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#e8f4ef',
  },

  backgroundImage: {
    opacity: 0.16,
  },

  header: {
    color: '#ffffff',
    fontSize: 26,
    textAlign: 'center',
    marginBottom: 24,
    fontWeight: '800',
    letterSpacing: 0.3,
  },

  card: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 28,
    padding: 24,
    shadowColor: '#0B3D2E',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 10,
    borderWidth: 1,
    borderColor: 'rgba(11,61,46,0.08)',
  },

  title: {
    fontWeight: '800',
    fontSize: 20,
    marginBottom: 14,
    color: '#0B3D2E',
  },

  input: {
    borderWidth: 1,
    borderColor: '#cde2d7',
    backgroundColor: '#f6fbf8',
    padding: 14,
    borderRadius: 14,
    marginTop: 12,
    color: '#122620',
  },

  button: {
    backgroundColor: '#0B3D2E',
    padding: 16,
    borderRadius: 14,
    marginTop: 20,
    alignItems: 'center',
    shadowColor: '#0B3D2E',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 18,
    elevation: 6,
  },

  disabledButton: {
    backgroundColor: '#b8c7be',
    opacity: 0.7,
  },

  back: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#0B3D2E',
    padding: 14,
    borderRadius: 14,
    marginTop: 20,
    marginRight: 10,
    alignItems: 'center',
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
    letterSpacing: 0.2,
  },

  backText: {
    color: '#0B3D2E',
    fontWeight: 'bold',
    fontSize: 15,
  },

  upload: {
    borderWidth: 1,
    borderColor: '#cde2d7',
    backgroundColor: '#fbfdfb',
    padding: 15,
    borderRadius: 14,
    marginTop: 12,
    alignItems: 'center',
  },

  success: {
    color: 'green',
    marginTop: 10,
  },

  error: {
    color: 'red',
    marginTop: 5,
    fontSize: 12,
  },

  modal: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.9)',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
  },
  modalBox: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 20,
    width: '90%',
    borderWidth: 3,
    borderColor: '#0B3D2E',
  },
  chapterContainer: {
    marginTop: 10,
  },
  chapterLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#0B3D2E',
  },
  chapterOption: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
  },
  selectedChapter: {
    borderColor: '#0B3D2E',
    backgroundColor: '#f0f8f0',
  },
  chapterText: {
    fontSize: 14,
  },
  loading: {
    textAlign: 'center',
    color: '#666',
    marginTop: 10,
  },
  confirmationText: {
    textAlign: 'center',
    color: '#666',
    fontSize: 16,
    marginTop: 20,
    marginBottom: 20,
  },

  logoPreview: {
    width: '100%',
    height: 120,
    marginTop: 12,
    borderRadius: 10,
  },
  dropdownButton: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    marginTop: 10,
    backgroundColor: '#fff',
    padding: 14,
  },
  dropdownButtonText: {
    fontSize: 16,
    color: '#333',
  },
  dropdownOverlay: {
    flex: 1,
    backgroundColor: '#00000080',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  dropdownContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    maxHeight: '70%',
    width: '100%',
    paddingBottom: 10,
  },
  dropdownPanel: {
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#d6e8de',
    marginTop: 10,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 8,
  },
  dropdownScroll: {
    maxHeight: 280,
    marginTop: 8,
  },
  dropdownTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    paddingBottom: 10,
    color: '#0B3D2E',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  dropdownItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  dropdownItemSelected: {
    backgroundColor: '#f0f8f0',
    borderLeftWidth: 4,
    borderLeftColor: '#0B3D2E',
  },
  dropdownItemText: {
    fontSize: 15,
    color: '#333',
  },
  dropdownItemTextSelected: {
    color: '#0B3D2E',
    fontWeight: 'bold',
  },
  dropdownClose: {
    backgroundColor: '#0B3D2E',
    padding: 12,
    borderRadius: 10,
    margin: 10,
    alignItems: 'center',
  },
  inputWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    marginTop: 10,
    paddingHorizontal: 12,
    backgroundColor: '#fff',
  },
  inputWithIconInput: {
    flex: 1,
    paddingVertical: 12,
  },
  eyeButton: {
    padding: 8,
  },
  eyeIcon: {
    fontSize: 18,
    color: '#555',
  },
  noChapers: {
    textAlign: 'center',
    color: '#999',
    padding: 20,
  },
  errorBox: {
    backgroundColor: '#ffe6e6',
    borderWidth: 1,
    borderColor: '#ff6b6b',
    borderRadius: 10,
    padding: 12,
    marginTop: 10,
  },
  errorText: {
    color: '#c92a2a',
    fontSize: 14,
    marginBottom: 10,
  },
  retryButton: {
    backgroundColor: '#ff6b6b',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  qrImage: {
    width: 200,
    height: 200,
    alignSelf: 'center',
    marginVertical: 20,
  },

  upiContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: 15,
  },

  upiIcon: {
    width: 60,
    height: 60,
  },

  paymentPreview: {
    width: '100%',
    height: 150,
    marginTop: 10,
    borderRadius: 10,
  },

  label: {
    marginTop: 15,
    fontWeight: 'bold',
    color: '#0B3D2E',
  },
});
