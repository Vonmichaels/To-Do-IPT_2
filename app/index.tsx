import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert,
  BackHandler,
  ScrollView,       
  Keyboard,
  Pressable,        
  StatusBar,
  Text,
  TextInput,
  View,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, MaterialIcons, Feather } from "@expo/vector-icons";

interface Task {
  id: string;
  text: string;
  done: boolean;
}

const STORAGE_KEY = "simple_tasks";

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (raw) {
        try { setTasks(JSON.parse(raw)); }
        catch { setTasks([]); }
      }
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!loading) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks, loading]);

  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (Keyboard.isVisible()) { Keyboard.dismiss(); return true; }
      return false;
    });
    return () => sub.remove();
  }, []);

  const total     = tasks.length;
  const doneCount = tasks.filter((t) => t.done).length;
  const pending   = total - doneCount;
  const hasText   = input.trim().length > 0;

  const addTask = useCallback(() => {
    const trimmed = input.trim();
    if (!trimmed) { Alert.alert("Oops!", "Please enter a task first."); return; }
    setTasks((prev) => [{ id: Date.now().toString(), text: trimmed, done: false }, ...prev]);
    setInput("");
    inputRef.current?.focus(); 
  }, [input]);

  const toggleTask = useCallback((id: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  }, []);

  const deleteTask = useCallback((id: string) => {
    Alert.alert("Delete Task", "Remove this task?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => setTasks((prev) => prev.filter((t) => t.id !== id)) },
    ]);
  }, []);

  const markAllDone = useCallback(() => {
    if (!tasks.length) return Alert.alert("No Tasks", "Add some tasks first!");
    if (tasks.every((t) => t.done)) return Alert.alert("Already Done", "All tasks are completed!");
    setTasks((prev) => prev.map((t) => ({ ...t, done: true })));
  }, [tasks]);

  const clearCompleted = useCallback(() => {
    const count = tasks.filter((t) => t.done).length;
    if (!count) return Alert.alert("Nothing to Clear", "No completed tasks found.");
    Alert.alert("Clear Completed", `Remove ${count} completed task(s)?`, [
      { text: "Cancel", style: "cancel" },
      { text: "Clear", style: "destructive", onPress: () => setTasks((prev) => prev.filter((t) => !t.done)) },
    ]);
  }, [tasks]);

  if (loading) {
    return (
      <View className="flex-1 bg-white items-center justify-center">
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text className="text-gray-400 text-sm mt-3">Loading...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-white">
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />

      <View className="px-5 pt-4 pb-4 bg-white border-b border-gray-100">
        <View className="flex-row items-center mb-4">
          <Ionicons name="checkmark-circle" size={24} color="#3b82f6" />
          <Text className="text-2xl font-bold text-gray-800 ml-2">To-Do Task by Encarnacion</Text>
        </View>

        <View className="flex-row mb-3">
          <View className="flex-1 bg-blue-50 rounded-xl py-2 items-center mr-2">
            <Text className="text-lg font-bold text-blue-500">{total}</Text>
            <Text className="text-xs text-gray-400 mt-0.5">Total</Text>
          </View>
          <View className="flex-1 bg-green-50 rounded-xl py-2 items-center mr-2">
            <Text className="text-lg font-bold text-green-500">{doneCount}</Text>
            <Text className="text-xs text-gray-400 mt-0.5">Done</Text>
          </View>
          <View className="flex-1 bg-orange-50 rounded-xl py-2 items-center">
            <Text className="text-lg font-bold text-orange-400">{pending}</Text>
            <Text className="text-xs text-gray-400 mt-0.5">Pending</Text>
          </View>
        </View>

        <View className="flex-row mb-4">
          <Pressable
            onPress={markAllDone}
            style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
            className="flex-1 bg-blue-500 rounded-xl py-2.5 flex-row items-center justify-center mr-2">
            <Ionicons name="checkmark-done" size={14} color="#fff" />
            <Text className="text-white text-xs font-semibold ml-1">Mark All Done</Text>
          </Pressable>

          <Pressable
            onPress={clearCompleted}
            style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
            className="flex-1 border border-red-200 rounded-xl py-2.5 flex-row items-center justify-center">
            <MaterialIcons name="delete-sweep" size={15} color="#f87171" />
            <Text className="text-red-400 text-xs font-semibold ml-1">Clear Done</Text>
          </Pressable>
        </View>

        <View className="flex-row items-center">
          <TextInput
            ref={inputRef}
            className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm mr-2"
            placeholder="Enter a task..."
            placeholderTextColor="#9ca3af"
            style={{ color: "#111827", textAlignVertical: "center" }}
            value={input}
            onChangeText={setInput}
            onSubmitEditing={addTask}  
            returnKeyType="done"
            underlineColorAndroid="transparent"
            maxLength={150}/>

          <Pressable
            onPress={addTask}
            disabled={!hasText}
            style={({ pressed }) => ({ opacity: pressed && hasText ? 0.7 : 1 })}
            className={`px-5 py-3 rounded-xl flex-row items-center ${hasText ? "bg-blue-500" : "bg-gray-200"}`}>
            <Feather name="plus" size={16} color={hasText ? "#fff" : "#9ca3af"} />
            <Text className={`text-sm font-semibold ml-1 ${hasText ? "text-white" : "text-gray-400"}`}>
              Add
            </Text>
          </Pressable>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1, backgroundColor: "#fff" }}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 10,
          paddingBottom: 20,
          flexGrow: 1,
        }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      >
        {tasks.length === 0 ? (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 80 }}>
            <Feather name="clipboard" size={56} color="#93c5fd" />
            <Text className="text-gray-600 font-semibold text-base mt-4">No tasks yet!</Text>
            <Text className="text-gray-400 text-sm mt-1 text-center">
              Type something above and tap Add.
            </Text>
          </View>
        ) : (
          tasks.map((item) => (
            <View
              key={item.id}
              style={{ opacity: item.done ? 0.6 : 1 }}
              className={`flex-row items-center rounded-xl px-3 py-3 mb-2 border ${
                item.done ? "bg-gray-50 border-gray-100" : "bg-white border-gray-200"
              }`}>
              <Pressable
                onPress={() => toggleTask(item.id)}
                style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
                className={`w-7 h-7 rounded-full border-2 items-center justify-center mr-3 flex-shrink-0 ${
                  item.done ? "bg-green-500 border-green-500" : "bg-white border-gray-300"
                }`}>
                {item.done && <Ionicons name="checkmark" size={14} color="#fff" />}
              </Pressable>

              <Text
                numberOfLines={3}
                className={`flex-1 text-sm ${item.done ? "text-gray-400 line-through" : "text-gray-700"}`}>
                {item.text}
              </Text>

              <Pressable
                onPress={() => deleteTask(item.id)}
                style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
                className="w-8 h-8 bg-red-50 rounded-lg items-center justify-center ml-2 flex-shrink-0">
                <Feather name="trash-2" size={16} color="#f87171" />
              </Pressable>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}