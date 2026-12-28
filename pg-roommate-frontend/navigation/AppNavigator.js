import React from "react";

import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// Import Screens
import LoginScreen from "../screens/LoginScreen";
import ForgotPasswordScreen from "../screens/ForgotPasswordScreen";
import ResetPasswordScreen from "../screens/ResetPasswordScreen";
import RegisterScreen from "../screens/RegisterScreen";
import HomeScreen from "../screens/HomeScreen";
import PGDetailsScreen from "../screens/PGDetailsScreen";
import FavoritesScreen from "../screens/FavoritesScreen";
import RoommateScreen from "../screens/RoommateScreen";
import CreateRoommateScreen from "../screens/CreateRoommateScreen";
import MyRoommateProfileScreen from "../screens/MyRoommateProfileScreen";
import ChatScreen from "../screens/ChatScreen";
import RoommateDetailsScreen from "../screens/RoommateDetailsScreen";
import AddPGScreen from "../screens/AddPGScreen";

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer
      linking={{
        prefixes: ["http://localhost:8081"],
        config: {
          screens: {
            Login: "",
            ResetPassword: "reset-password/:token",
          },
        },
      }}
    >
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{
          headerStyle: {
            backgroundColor: "#294C3B",
          },
          headerTintColor: "#FFFFFF",
          headerTitleStyle: {
            fontWeight: "700",
            fontSize: 18,
          },
          headerShadowVisible: false,
          headerBackTitleVisible: false,
          contentStyle: {
            backgroundColor: "#F5F3EC",
          },
        }}
      >
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{
            headerShown: false,
          }}
        />

        <Stack.Screen
          name="ForgotPassword"
          component={ForgotPasswordScreen}
          options={{
            title: "Forgot Password",
          }}
        />

        <Stack.Screen
          name="ResetPassword"
          component={ResetPasswordScreen}
          options={{
            title: "Reset Password",
          }}
        />

        <Stack.Screen
          name="Register"
          component={RegisterScreen}
          options={{
            title: "Create Account",
            headerShown: false,
          }}
        />

        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{
            title: "StayWithMe",
            headerLeft: () => null,
          }}
        />

        <Stack.Screen
          name="PGDetails"
          component={PGDetailsScreen}
          options={{
            title: "PG Details",
          }}
        />

        <Stack.Screen
          name="Favorites"
          component={FavoritesScreen}
          options={{
            title: "My Favorites",
          }}
        />

        <Stack.Screen
          name="Roommates"
          component={RoommateScreen}
          options={{
            title: "Find Roommates",
          }}
        />

        <Stack.Screen
          name="CreateRoommate"
          component={CreateRoommateScreen}
          options={{
            title: "Create Profile",
          }}
        />

        <Stack.Screen
          name="MyRoommateProfile"
          component={MyRoommateProfileScreen}
          options={{
            title: "My Profile",
          }}
        />

        <Stack.Screen
          name="Chat"
          component={ChatScreen}
          options={{
            title: "Messages",
          }}
        />

        <Stack.Screen
          name="RoommateDetails"
          component={RoommateDetailsScreen}
          options={{
            title: "Roommate Profile",
          }}
        />

        <Stack.Screen
          name="AddPG"
          component={AddPGScreen}
          options={{
            title: "Add PG",
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
