  import { createDrawerNavigator } from "@react-navigation/drawer"
  import { createStackNavigator } from '@react-navigation/stack';
  import Home from "./Home";
  import Calendar from "./Calendar";
  import { PaperProvider } from "react-native-paper";
  import { Text, View } from "react-native";
  import { useStore } from "../Store/calendar.store";
  import 'react-native-gesture-handler';



  export default function RootLayout() {

      return (
      
          <Layout />
      
      )

      
  }


  function CustomDrawerContent() {
    return (
      <View style={{ flex: 1, justifyContent: "center", marginTop: 50 }}>
        <Text style={{ textAlign: "center", color: "#6A994E", fontWeight: "bold" }}>
          made with love ❤️ by Ghohan
        </Text>
      </View>
    );
  }

  const Drawer = createDrawerNavigator();

  export function Layout() {
    
    const avgAttendance = useStore((state) => state.avgAttendance());

    return (
      <PaperProvider>
        <Drawer.Navigator
          initialRouteName="MainStack"
          drawerContent={() => <CustomDrawerContent />}
          screenOptions={{
            headerStyle: { backgroundColor: "#6A994E" },
            headerTitleStyle: { color: "#fff" },
            headerTintColor: "#fff",
            drawerActiveBackgroundColor: "#6A994E",
            drawerActiveTintColor: "#fff",
            headerRight: () => (
              <Text
                style={{
                  color: "white",
                  fontWeight: "bold",
                  fontSize: 16,
                  marginRight: 10,
                }}
              >
                Avg : {avgAttendance}%
              </Text>
            ),
          }}
        >
          <Drawer.Screen name="MainStack" component={CalendarLayout} options={{ title : "Nmites lifeLine"}} />
          {/* <Drawer.Screen name="Logout" component={AuthLayout} /> */}
        </Drawer.Navigator>
      </PaperProvider>
    );
  }

   const Stack = createStackNavigator();
   
  export function CalendarLayout(){
     

      return(
      <Stack.Navigator screenOptions={{headerShown:false}}>
        <Stack.Screen name="HomeScreen" component={Home} /> 
        <Stack.Screen name="Calendar" component={Calendar}/>
      </Stack.Navigator>

      )
  }

