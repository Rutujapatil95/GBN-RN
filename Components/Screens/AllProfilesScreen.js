import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  LayoutAnimation,
  Platform,
  UIManager,
  Image,
  Animated,
  Dimensions,
  Linking,
  TextInput,
  Alert,
  ScrollView,
  Share,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Picker } from '@react-native-picker/picker';
import axios from 'axios';
import PreviewScreen from './PreviewScreen';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

if (Platform.OS === 'android') {
  UIManager.setLayoutAnimationEnabledExperimental?.(true);
}

const AllProfilesScreen = () => {
  const navigation = useNavigation();
  const [data, setData] = useState([]);
  const [selectedHtml, setSelectedHtml] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [loadingUserId, setLoadingUserId] = useState(null);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({});
  const [userId, setUserId] = useState(null);
  const [websiteHtml, setWebsiteHtml] = useState('');
  const [isEditingWebsite, setIsEditingWebsite] = useState(false);

  const [editingUserId, setEditingUserId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [updating, setUpdating] = useState(false);
  const [editWebsiteForm, setEditWebsiteForm] = useState({
    company: '',
    services: '',
    about: '',
    footerInfo: '',
    theme: 'Modern',
  });

  const [drawerOpen, setDrawerOpen] = useState(false);
  const DRAWER_WIDTH = width * 0.75;
  const slideAnim = useState(new Animated.Value(-DRAWER_WIDTH))[0];

  const [currentUser, setCurrentUser] = useState(null);

  const LOCAL_BACKEND_HOST = Platform.select({
    android: 'http://10.0.2.2',
    ios: 'http://127.0.0.1',
    default: 'http://192.168.1.8',
  });

  const BASE_URL = `${LOCAL_BACKEND_HOST}:5001`;
  const PYTHON_URL = `${LOCAL_BACKEND_HOST}:8000`;

  useEffect(() => {
    const loadUser = async () => {
      try {
        console.log('📦 Loading user from AsyncStorage...');

        const id = await AsyncStorage.getItem('userId');
        const token = await AsyncStorage.getItem('accessToken');

        console.log('✅ Loaded UserID:', id);
        console.log('✅ Loaded Token:', token);

        if (id) {
          setUserId(id);
        } else {
          console.log('❌ No userId found');
        }
      } catch (error) {
        console.log('🚨 AsyncStorage Error:', error);
      }
    };

    loadUser();
  }, []);

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    if (userId) {
      fetchCurrentUser();
      fetchMyWebsite();
    }
  }, [userId]);

  const getImageUrl = path => {
    if (!path) return null;
    return `${BASE_URL}/${path.replace(/\\/g, '/')}`;
  };

  // ================= USERS =================
  const fetchUsers = async () => {
    if (loading) return;

    setLoading(true);
    try {
      const res = await axios.get(
        `${BASE_URL}/api/member/list?page=${page}&limit=10`,
      );

      const users = res.data.data || [];

      setData(prev => [...prev, ...users]);
      setPage(prev => prev + 1);
    } catch (err) {
      console.log(err);
    }

    setLoading(false);
  };

  // ================= CURRENT USER =================
 const fetchCurrentUser = async () => {
  try {
    console.log('📡 Fetching current user profile');

    const token = await AsyncStorage.getItem('accessToken');

    const res = await axios.get(`${BASE_URL}/api/member/profile`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const user = res.data.data;

    console.log('✅ USER:', user);

    setCurrentUser(user);

    setProfileForm({
      name: user.name,
      email: user.email,
      mobile: user.mobile,
      companyName: user.companyName,
    });

    setWebsiteHtml(user.websiteHtml || '');
  } catch (err) {
    console.log('🚨 User fetch error:', err.response?.data || err.message);
  }
};
  const fetchMyWebsite = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/api/website/website/${userId}`);
      const site = res.data.website;

      if (site) {
        setWebsiteHtml(site.html);

        setEditWebsiteForm({
          company: site.company || '',
          services: site.services || '',
          about: site.about || '',
          footerInfo: site.footerInfo || '',
          theme: site.theme || 'Modern',
        });
      }
    } catch (err) {
      console.log(err);
    }
  };

  // ================= FULL PROFILE =================
 const fetchUserProfile = async id => {
  try {
    const res = await axios.get(`${BASE_URL}/api/member/${id}`);

    setData(prev =>
      prev.map(item =>
        item._id === id ? { ...item, ...res.data.data } : item
      ),
    );
  } catch (err) {
    console.log('❌ ERROR:', err.response?.data || err.message);
  }
};

  const updateWebsite = async () => {
    try {
      if (!editWebsiteForm.company?.trim()) {
        alert('Please enter your company name');
        return;
      }

      console.log('📤 Generating website...');

      const formData = new FormData();
      formData.append('company', editWebsiteForm.company);
      formData.append('services', editWebsiteForm.services || '');
      formData.append('about', editWebsiteForm.about || '');

      // ✅ FIXED NAME
      formData.append('footerInfo', editWebsiteForm.footerInfo || '');

      const res = await axios.post(`${PYTHON_URL}/generate`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      console.log('🔥 API RESPONSE:', res.data);

      if (!res.data?.websites || res.data.websites.length === 0) {
        alert('Failed to generate website ❌');
        return;
      }

      // ✅ SAFE THEME MATCH
      let selected = res.data.websites.find(
        w => w.style?.toLowerCase() === editWebsiteForm.theme?.toLowerCase(),
      );

      // ✅ FALLBACK
      if (!selected) {
        console.log('⚠️ Theme not found → using first template');
        selected = res.data.websites[0];
      }

      const updatedHtml = selected?.html;

      // ❗ FIX: REMOVE LENGTH CHECK
      if (!updatedHtml) {
        alert('Website generation failed ❌');
        return;
      }

      console.log('💾 Saving website...');

      const saveRes = await axios.post(`${BASE_URL}/api/website/save-website`, {
        userId,
        html: updatedHtml,
        theme: editWebsiteForm.theme,
        company: editWebsiteForm.company,
        services: editWebsiteForm.services,
        about: editWebsiteForm.about,
        footerInfo: editWebsiteForm.footerInfo,
      });

      const savedWebsite = saveRes.data.website;

      console.log('✅ Saved:', savedWebsite);

      if (savedWebsite?.html) {
        setWebsiteHtml(savedWebsite.html);
      }

      setEditWebsiteForm({
        company: savedWebsite.company || '',
        services: savedWebsite.services || '',
        about: savedWebsite.about || '',
        footerInfo: savedWebsite.footerInfo || '',
        theme: savedWebsite.theme || 'Modern',
      });

      await fetchMyWebsite();
      setIsEditingWebsite(false);

      alert('Website Updated ✅');
    } catch (err) {
      console.log('❌ FULL ERROR:', err);
      console.log('❌ MESSAGE:', err.message);
      console.log('❌ RESPONSE:', err.response?.data);
      console.log('❌ CONFIG:', err.config);
      alert(
        'Failed to update website: ' +
          (err.response?.data?.message || err.message),
      );
    }
  };

  // ================= UPDATE =================
  const updateUserProfile = async id => {
    try {
      await axios.put(`${BASE_URL}/api/admin/member/${id}`, editForm);

      alert('Updated Successfully ✅');
      setEditingUserId(null);
      fetchUserProfile(id);
    } catch (err) {
      console.log(err);
      alert('Update Failed ❌');
    }
  };

  // ================= DELETE ACCOUNT =================
const deleteAccount = async () => {
  Alert.alert(
    "⚠️ Deactivate Account",
    "Are you sure you want to deactivate your account?",
    [
      { text: "Cancel", style: "cancel" },
      {
        text: "Yes",
        onPress: async () => {
          try {
            const token = await AsyncStorage.getItem("accessToken");

            const res = await axios.put(
              `${BASE_URL}/api/member/delete/${userId}`,
              {},
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              }
            );

            console.log("DELETE RESPONSE:", res?.data);

            // ✅ CLEAR STATE
            setCurrentUser(null);

            // ✅ CLEAR STORAGE
            await AsyncStorage.clear();

            // ✅ NAVIGATE
            navigation.replace("Login");

          } catch (err) {
            console.log("DELETE ERROR:", err?.response?.data || err.message);

            Alert.alert(
              "Error",
              err?.response?.data?.message || "Failed to deactivate account"
            );
          }
        },
      },
    ]
  );
};

  // ================= WEBSITE =================
  const fetchWebsiteForUser = async userId => {
    try {
      console.log('📡 Fetching website for:', userId);

      const res = await axios.get(`${BASE_URL}/api/website/website/${userId}`);
      const site = res.data.website;

      console.log('🎯 Found Site:', site);

      setData(prev =>
        prev.map(item =>
          item._id === userId ? { ...item, html: site?.html || null } : item,
        ),
      );
    } catch (err) {
      console.log('🚨 Website Error:', err);
    }
  };

  // ================= EXPAND =================
  const toggleExpand = item => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);

    const isOpening = expandedId !== item._id;
    setExpandedId(isOpening ? item._id : null);

    if (isOpening) {
      fetchUserProfile(item._id);
      fetchWebsiteForUser(item._id);
    }
  };

  // ================= DRAWER =================
  const toggleDrawer = () => {
    Animated.timing(slideAnim, {
      toValue: drawerOpen ? -DRAWER_WIDTH : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
    setDrawerOpen(!drawerOpen);
  };

  if (selectedHtml) {
    return (
      <PreviewScreen
        html={selectedHtml}
        onClose={() => setSelectedHtml(null)}
      />
    );
  }
  const updateMyProfile = async () => {
    if (updating) return;

    setUpdating(true);

    try {
      const token = await AsyncStorage.getItem('accessToken');

      await axios.put(`${BASE_URL}/api/member/profile`, profileForm, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      alert('Updated ✅');

      // Refresh user data from backend
      await fetchCurrentUser();

      // Close edit mode
      setIsEditingProfile(false);
    } catch (err) {
      console.log(err.response?.data || err.message);
      alert('Update Failed ❌');
    }

    setUpdating(false);
  };

  const shareWebsite = () => {
    if (!editWebsiteForm.company) {
      alert('Please create website first');
      return;
    }

    const slug = editWebsiteForm.company.toLowerCase().replace(/\s+/g, '-');

    const url = `${BASE_URL}/site/${slug}`;

    Share.share({
      message: `Check my website: ${url}`,
    });
  };

  // ================= ITEM =================
  const renderItem = ({ item }) => {
    const isExpanded = expandedId === item._id;
    const isLoadingThis = loadingUserId === item._id;

    return (
      <TouchableOpacity style={styles.card} onPress={() => toggleExpand(item)}>
        <View style={styles.header}>
          <View style={styles.avatar}>
            {item.companyLogo ? (
              <Image
                source={{ uri: getImageUrl(item.companyLogo) }}
                style={styles.logo}
              />
            ) : (
              <Text style={styles.avatarText}>{item.name?.charAt(0)}</Text>
            )}
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.company}>{item.companyName}</Text>
          </View>
        </View>

        {isExpanded && (
          <View style={styles.dropdown}>
            {editingUserId === item._id ? (
              <>
                <TextInput
                  style={styles.input}
                  value={editForm.name}
                  onChangeText={t => setEditForm({ ...editForm, name: t })}
                  placeholder="Name"
                />

                <TextInput
                  style={styles.input}
                  value={editForm.email}
                  onChangeText={t => setEditForm({ ...editForm, email: t })}
                  placeholder="Email"
                />

                <TextInput
                  style={styles.input}
                  value={editForm.mobile}
                  onChangeText={t => setEditForm({ ...editForm, mobile: t })}
                  placeholder="Mobile"
                />

                <TextInput
                  style={styles.input}
                  value={editForm.companyName}
                  onChangeText={t =>
                    setEditForm({ ...editForm, companyName: t })
                  }
                  placeholder="Company"
                />

                <TouchableOpacity
                  style={styles.button}
                  onPress={() => updateUserProfile(item._id)}
                >
                  <Text style={styles.buttonText}>Save</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text>📧 {item.email}</Text>
                <Text>📱 {item.mobile}</Text>
                <Text>🏢 {item.companyName}</Text>
              </>
            )}

            {isLoadingThis ? (
              <ActivityIndicator />
            ) : item.html ? (
              <TouchableOpacity
                style={styles.button}
                onPress={() => {
                  console.log('🌐 Opening Website...');
                  setSelectedHtml(item.html);
                }}
              >
                <Text style={styles.buttonText}>View Website</Text>
              </TouchableOpacity>
            ) : (
              <Text style={{ marginTop: 8, color: '#888' }}>
                No Website Available
              </Text>
            )}
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.topHeader}>
        <TouchableOpacity onPress={toggleDrawer}>
          <Text style={styles.menu}>☰</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>GBN</Text>
      </View>

      {drawerOpen && (
        <TouchableOpacity style={styles.overlay} onPress={toggleDrawer} />
      )}

      <Animated.View
        style={[styles.drawer, { transform: [{ translateX: slideAnim }] }]}
      >
        <ScrollView
          style={styles.drawerContainer}
          showsVerticalScrollIndicator={true}
        >
          {/* 🔥 PROFILE HEADER */}
          <View style={styles.profileHeader}>
            <View style={styles.avatarBig}>
              {currentUser?.companyLogo ? (
                <Image
                  source={{
                    uri: `${BASE_URL}/${currentUser.companyLogo.replace(
                      /\\/g,
                      '/',
                    )}`,
                  }}
                  style={styles.avatarImage}
                />
              ) : (
                <Text style={styles.avatarTextBig}>
                  {currentUser?.name?.charAt(0)}
                </Text>
              )}
            </View>

            <Text style={styles.nameBig}>{currentUser?.name}</Text>
            <Text style={styles.companyBig}>{currentUser?.companyName}</Text>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.info}>📧 {currentUser?.email}</Text>
            <Text style={styles.info}>📱 {currentUser?.mobile}</Text>
          </View>

          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => {
              console.log('🟢 Edit Profile button clicked');
              setIsEditingProfile(true);
            }}
          >
            <Text style={styles.btnText}>Edit Profile</Text>
          </TouchableOpacity>

          {isEditingProfile && (
            <View style={styles.websiteCard}>
              <Text style={styles.sectionTitle}>✏️ Edit Profile</Text>

              <TextInput
                style={styles.input}
                value={profileForm.name}
                onChangeText={t => setProfileForm({ ...profileForm, name: t })}
                placeholder="Name"
              />

              <TextInput
                style={styles.input}
                value={profileForm.email}
                onChangeText={t => setProfileForm({ ...profileForm, email: t })}
                placeholder="Email"
              />

              <TextInput
                style={styles.input}
                value={profileForm.mobile}
                onChangeText={t =>
                  setProfileForm({ ...profileForm, mobile: t })
                }
                placeholder="Mobile"
              />

              <TextInput
                style={styles.input}
                value={profileForm.companyName}
                onChangeText={t =>
                  setProfileForm({ ...profileForm, companyName: t })
                }
                placeholder="Company"
              />

              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={updateMyProfile}
              >
                <Text style={styles.btnText}>
                  {updating ? 'Updating...' : 'Save Profile'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.primaryBtn, { backgroundColor: '#999' }]}
                onPress={() => setIsEditingProfile(false)}
              >
                <Text style={styles.btnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          )}

          <TouchableOpacity
            style={[styles.primaryBtn, { backgroundColor: '#dc2626' }]}
            onPress={deleteAccount}
          >
            <Text style={styles.btnText}>🗑️ Delete Account</Text>
          </TouchableOpacity>

          <View style={styles.websiteCard}>
            <Text style={styles.sectionTitle}>🌐 My Website</Text>

            {isEditingWebsite ? (
              <>
                <TextInput
                  style={styles.input}
                  placeholder="Company Name"
                  value={editWebsiteForm.company}
                  onChangeText={t =>
                    setEditWebsiteForm({ ...editWebsiteForm, company: t })
                  }
                />

                <TextInput
                  style={styles.input}
                  placeholder="Services"
                  value={editWebsiteForm.services}
                  onChangeText={t =>
                    setEditWebsiteForm({ ...editWebsiteForm, services: t })
                  }
                  multiline
                />

                <TextInput
                  style={styles.input}
                  placeholder="About"
                  value={editWebsiteForm.about}
                  onChangeText={t =>
                    setEditWebsiteForm({ ...editWebsiteForm, about: t })
                  }
                  multiline
                />

                <Text style={styles.label}>Theme</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={editWebsiteForm.theme}
                    onValueChange={itemValue =>
                      setEditWebsiteForm({
                        ...editWebsiteForm,
                        theme: itemValue,
                      })
                    }
                    style={styles.picker}
                  >
                    <Picker.Item label="Modern" value="Modern" />
                    <Picker.Item label="Dark Premium" value="Dark" />
                    <Picker.Item label="Minimal Elegance" value="Minimal" />
                    <Picker.Item label="Card Design" value="Card" />
                    <Picker.Item label="Hero" value="Hero" />
                  </Picker>
                </View>

                <TouchableOpacity
                  style={styles.primaryBtn}
                  onPress={updateWebsite}
                >
                  <Text style={styles.btnText}>Save Website</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                {websiteHtml ? (
                  <TouchableOpacity
                    style={styles.secondaryBtn}
                    onPress={() => setSelectedHtml(websiteHtml)}
                  >
                    <Text style={styles.btnText}>View Website</Text>
                  </TouchableOpacity>
                ) : (
                  <Text style={styles.noWebsite}>No Website Created</Text>
                )}
                <TouchableOpacity
                  style={[styles.secondaryBtn, { backgroundColor: '#2563eb' }]}
                  onPress={shareWebsite}
                >
                  <Text style={styles.btnText}>🔗 Share Website</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.primaryBtn}
                  onPress={() => {
                    console.log('🟢 Edit Website Clicked');

                    if (!editWebsiteForm.company && currentUser?.companyName) {
                      setEditWebsiteForm(prev => ({
                        ...prev,
                        company: currentUser.companyName,
                      }));
                    }

                    setIsEditingWebsite(true);
                  }}
                >
                  <Text style={styles.btnText}>Edit Website</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </ScrollView>
      </Animated.View>

      <View style={styles.container}>
        <FlatList
          data={data}
          keyExtractor={item => item._id}
          renderItem={renderItem}
          onEndReached={fetchUsers}
          onEndReachedThreshold={0.5}
          ListFooterComponent={loading ? <ActivityIndicator /> : null}
        />
      </View>
    </View>
  );
};

export default AllProfilesScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f6fb',
    padding: 16,
  },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#2F4F1E',
    marginTop: 50,
  },
  menu: { fontSize: 24, color: '#fff' },
  headerTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginRight: 164,
  },

  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    marginTop: 22,
    elevation: 3,
  },
  header: { flexDirection: 'row', alignItems: 'center' },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#2F4F1E',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  logo: { width: '100%', height: '100%', borderRadius: 25 },
  avatarText: { color: '#fff', fontSize: 18 },
  name: { fontWeight: 'bold' },
  company: { color: '#777' },

  dropdown: { marginTop: 10 },
  button: {
    backgroundColor: '#2F4F1E',
    padding: 10,
    borderRadius: 8,
    marginTop: 10,
    alignItems: 'center',
  },
  buttonText: { color: '#fff' },

  input: {
    backgroundColor: '#f1f3f6',
    padding: 10,
    borderRadius: 8,
    marginTop: 8,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
    zIndex: 999,
  },
  drawer: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: '75%',
    backgroundColor: '#fff',
    padding: 20,
    elevation: 10,
    zIndex: 1000,
  },
  drawerContainer: {
    flex: 1,
    marginTop: 50,
  },

  profileHeader: {
    backgroundColor: '#2F4F1E',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    marginBottom: 40,
  },

  avatarBig: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },

  avatarTextBig: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2F4F1E',
  },

  nameBig: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },

  companyBig: {
    color: '#cde3dc',
    fontSize: 13,
  },

  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 15,
    elevation: 2,
  },

  info: {
    fontSize: 13,
    marginBottom: 4,
  },

  primaryBtn: {
    backgroundColor: '#2F4F1E',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 10,
  },

  secondaryBtn: {
    backgroundColor: '#1f6f54',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 10,
  },

  btnText: {
    color: '#fff',
    fontWeight: 'bold',
  },

  websiteCard: {
    marginTop: 10,
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: 12,
    elevation: 2,
  },

  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: 8,
  },

  textArea: {
    backgroundColor: '#f1f3f6',
    padding: 10,
    borderRadius: 10,
    minHeight: 100,
    marginBottom: 10,
  },

  noWebsite: {
    color: '#999',
    marginBottom: 10,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
    marginTop: 10,
  },
  pickerContainer: {
    backgroundColor: '#f1f3f6',
    borderRadius: 10,
    marginBottom: 10,
    overflow: 'hidden',
  },
  picker: {
    height: 50,
    color: '#333',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 35,
  },
});
