import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { LoadingState } from '../components/StateViews';
import { useAuth } from '../context/AuthContext';
import { ForgotPasswordScreen } from '../screens/auth/ForgotPasswordScreen';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { RegisterScreen } from '../screens/auth/RegisterScreen';
import { ResetPasswordScreen } from '../screens/auth/ResetPasswordScreen';
import { WelcomeScreen } from '../screens/auth/WelcomeScreen';
import { CatalogoCursosScreen } from '../screens/cursos/CatalogoCursosScreen';
import { CursoDetalleScreen } from '../screens/cursos/CursoDetalleScreen';
import { CursoFormScreen } from '../screens/cursos/CursoFormScreen';
import { SkillsManagerScreen } from '../screens/cursos/SkillsManagerScreen';
import { GestionInscripcionesScreen } from '../screens/inscripciones/GestionInscripcionesScreen';
import { MisInscripcionesScreen } from '../screens/inscripciones/MisInscripcionesScreen';
import { LeccionDetalleScreen } from '../screens/lecciones/LeccionDetalleScreen';
import { CursoEstructuraScreen } from '../screens/modulos/CursoEstructuraScreen';
import { EditPerfilScreen } from '../screens/perfil/EditPerfilScreen';
import { PerfilScreen } from '../screens/perfil/PerfilScreen';
import { AdminRolesPermisosScreen } from '../screens/usuarios/AdminRolesPermisosScreen';
import { AdminUsuariosScreen } from '../screens/usuarios/AdminUsuariosScreen';
import { colors } from '../theme/tokens';
import {
  AuthStackParamList,
  CursosStackParamList,
  InscripcionesStackParamList,
  MainTabParamList,
  PerfilStackParamList,
} from './types';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const CursosStack = createNativeStackNavigator<CursosStackParamList>();
const InscripcionesStack =
  createNativeStackNavigator<InscripcionesStackParamList>();
const PerfilStack = createNativeStackNavigator<PerfilStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

const headerOptions = {
  headerStyle: { backgroundColor: colors.primary },
  headerTintColor: colors.textOnPrimary,
  headerTitleStyle: { fontWeight: '600' as const },
};

function CursosNavigator() {
  return (
    <CursosStack.Navigator screenOptions={headerOptions}>
      <CursosStack.Screen
        name="CatalogoCursos"
        component={CatalogoCursosScreen}
        options={{ title: 'Cursos' }}
      />
      <CursosStack.Screen
        name="CursoDetalle"
        component={CursoDetalleScreen}
        options={{ title: 'Detalle del curso' }}
      />
      <CursosStack.Screen
        name="CursoForm"
        component={CursoFormScreen}
        options={({ route }) => ({
          title: route.params?.idCurso ? 'Editar curso' : 'Nuevo curso',
        })}
      />
      <CursosStack.Screen
        name="CursoEstructura"
        component={CursoEstructuraScreen}
        options={{ title: 'Modulos y lecciones' }}
      />
      <CursosStack.Screen
        name="LeccionDetalle"
        component={LeccionDetalleScreen}
        options={{ title: 'Leccion y PDFs' }}
      />
      <CursosStack.Screen
        name="SkillsManager"
        component={SkillsManagerScreen}
        options={{ title: 'Catalogo de skills' }}
      />
    </CursosStack.Navigator>
  );
}

function InscripcionesNavigator() {
  return (
    <InscripcionesStack.Navigator screenOptions={headerOptions}>
      <InscripcionesStack.Screen
        name="MisInscripciones"
        component={MisInscripcionesScreen}
        options={{ title: 'Mis inscripciones' }}
      />
      <InscripcionesStack.Screen
        name="GestionInscripciones"
        component={GestionInscripcionesScreen}
        options={{ title: 'Solicitudes de inscripcion' }}
      />
    </InscripcionesStack.Navigator>
  );
}

function PerfilNavigator() {
  return (
    <PerfilStack.Navigator screenOptions={headerOptions}>
      <PerfilStack.Screen
        name="PerfilHome"
        component={PerfilScreen}
        options={{ title: 'Mi perfil' }}
      />
      <PerfilStack.Screen
        name="EditPerfil"
        component={EditPerfilScreen}
        options={{ title: 'Editar perfil' }}
      />
      <PerfilStack.Screen
        name="AdminUsuarios"
        component={AdminUsuariosScreen}
        options={{ title: 'Administracion de usuarios' }}
      />
      <PerfilStack.Screen
        name="AdminRolesPermisos"
        component={AdminRolesPermisosScreen}
        options={{ title: 'Roles y permisos' }}
      />
      <PerfilStack.Screen
        name="GestionInscripciones"
        component={GestionInscripcionesScreen}
        options={{ title: 'Solicitudes de inscripcion' }}
      />
      <PerfilStack.Screen
        name="SkillsManager"
        component={SkillsManagerScreen}
        options={{ title: 'Catalogo de skills' }}
      />
    </PerfilStack.Navigator>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 60,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarIcon: ({ color, size }) => {
          const iconName: keyof typeof Ionicons.glyphMap =
            route.name === 'CursosTab'
              ? 'book-outline'
              : route.name === 'InscripcionesTab'
                ? 'school-outline'
                : 'person-circle-outline';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="CursosTab"
        component={CursosNavigator}
        options={{ title: 'Cursos' }}
      />
      <Tab.Screen
        name="InscripcionesTab"
        component={InscripcionesNavigator}
        options={{ title: 'Inscripciones' }}
      />
      <Tab.Screen
        name="PerfilTab"
        component={PerfilNavigator}
        options={{ title: 'Perfil' }}
      />
    </Tab.Navigator>
  );
}

export function AppNavigator() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingState message="Iniciando Campus Smart..." />;
  }

  return (
    <NavigationContainer>
      {isAuthenticated ? (
        <MainTabs />
      ) : (
        <AuthStack.Navigator screenOptions={headerOptions}>
          <AuthStack.Screen
            name="Welcome"
            component={WelcomeScreen}
            options={{ headerShown: false }}
          />
          <AuthStack.Screen
            name="Login"
            component={LoginScreen}
            options={{ title: 'Iniciar sesion' }}
          />
          <AuthStack.Screen
            name="Register"
            component={RegisterScreen}
            options={{ title: 'Crear cuenta' }}
          />
          <AuthStack.Screen
            name="ForgotPassword"
            component={ForgotPasswordScreen}
            options={{ title: 'Recuperar contrasena' }}
          />
          <AuthStack.Screen
            name="ResetPassword"
            component={ResetPasswordScreen}
            options={{ title: 'Restablecer contrasena' }}
          />
        </AuthStack.Navigator>
      )}
    </NavigationContainer>
  );
}
