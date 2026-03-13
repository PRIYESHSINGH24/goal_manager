import React, { useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import './global.css';

export default function App() {
  const [goals, setGoals] = useState([]);
  const [goalInput, setGoalInput] = useState('');
  const [editingText, setEditingText] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  const completedCount = goals.filter((goal) => goal.completed).length;
  const pendingCount = goals.length - completedCount;
  const completionPercent = goals.length
    ? Math.round((completedCount / goals.length) * 100)
    : 0;

  const filteredGoals = goals.filter((goal) => {
    if (activeFilter === 'done') return goal.completed;
    if (activeFilter === 'pending') return !goal.completed;
    return true;
  });

  const handleAddGoal = () => {
    const trimmedGoal = goalInput.trim();
    if (!trimmedGoal) {
      Alert.alert('Invalid Goal', 'Please enter a goal before adding.');
      return;
    }

    const newGoal = {
      id: Date.now().toString() + Math.random().toString(16).slice(2),
      text: trimmedGoal,
      completed: false,
      isEditing: false,
    };

    setGoals((prevGoals) => [...prevGoals, newGoal]);
    setGoalInput('');
  };

  const handleDeleteGoal = (goalId) => {
    setGoals((prevGoals) => prevGoals.filter((goal) => goal.id !== goalId));
  };

  const handleToggleDone = (goalId) => {
    setGoals((prevGoals) =>
      prevGoals.map((goal) =>
        goal.id === goalId ? { ...goal, completed: !goal.completed } : goal
      )
    );
  };

  const handleStartEdit = (goalId, currentText) => {
    setEditingText(currentText);
    setGoals((prevGoals) =>
      prevGoals.map((goal) =>
        goal.id === goalId
          ? { ...goal, isEditing: true }
          : { ...goal, isEditing: false }
      )
    );
  };

  const handleSaveEdit = (goalId) => {
    const trimmedText = editingText.trim();
    if (!trimmedText) {
      Alert.alert('Invalid Goal', 'Goal text cannot be empty.');
      return;
    }

    setGoals((prevGoals) =>
      prevGoals.map((goal) =>
        goal.id === goalId
          ? { ...goal, text: trimmedText, isEditing: false }
          : goal
      )
    );
    setEditingText('');
  };

  const handleCancelEdit = (goalId) => {
    setGoals((prevGoals) =>
      prevGoals.map((goal) =>
        goal.id === goalId ? { ...goal, isEditing: false } : goal
      )
    );
    setEditingText('');
  };

  const getEmptyMessage = () => {
    if (activeFilter === 'done') return 'No completed goals yet.';
    if (activeFilter === 'pending') return 'No pending goals. Great pace.';
    return 'No goals yet. Add your first mission above.';
  };

  const renderFilterButton = (value, label) => {
    const isActive = activeFilter === value;
    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => setActiveFilter(value)}
        className="flex-1 overflow-hidden rounded-full border border-slate-200"
      >
        {isActive ? (
          <LinearGradient
            colors={['#ea580c', '#f59e0b']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            className="items-center justify-center py-2"
          >
            <Text className="text-xs font-extrabold uppercase tracking-wide text-white">
              {label}
            </Text>
          </LinearGradient>
        ) : (
          <View className="items-center justify-center bg-white py-2">
            <Text className="text-xs font-bold uppercase tracking-wide text-slate-700">
              {label}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderGoalItem = ({ item }) => (
    <View
      className={`mb-3 rounded-2xl border px-3 py-3 ${
        item.completed
          ? 'border-emerald-200 bg-emerald-50'
          : 'border-orange-200 bg-white'
      }`}
    >
      {item.isEditing ? (
        <TextInput
          value={editingText}
          onChangeText={setEditingText}
          placeholder="Edit your goal"
          placeholderTextColor="#94a3b8"
          className="mb-2 rounded-xl border border-emerald-300 bg-white px-3 py-2 text-base text-slate-900"
        />
      ) : (
        <View className="mb-2 flex-row items-start">
          <View
            className={`mr-2 mt-1.5 h-2.5 w-2.5 rounded-full ${
              item.completed ? 'bg-emerald-500' : 'bg-orange-500'
            }`}
          />
          <Text
            className={`flex-1 text-base leading-6 ${
              item.completed
                ? 'text-slate-500 line-through'
                : 'text-slate-900'
            }`}
          >
            {item.text}
          </Text>
        </View>
      )}

      {!item.isEditing && (
        <View
          className={`mb-2 self-start rounded-full px-3 py-1 ${
            item.completed ? 'bg-emerald-100' : 'bg-orange-100'
          }`}
        >
          <Text className="text-[10px] font-extrabold uppercase tracking-widest text-slate-700">
            {item.completed ? 'Completed' : 'In Progress'}
          </Text>
        </View>
      )}

      <View className="flex-row flex-wrap">
        {item.isEditing ? (
          <>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => handleSaveEdit(item.id)}
              className="mr-2 rounded-lg bg-emerald-700 px-4 py-2"
            >
              <Text className="text-sm font-bold text-white">Save</Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => handleCancelEdit(item.id)}
              className="rounded-lg bg-slate-500 px-4 py-2"
            >
              <Text className="text-sm font-bold text-white">Cancel</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => handleStartEdit(item.id, item.text)}
              className="mb-2 mr-2 rounded-lg bg-blue-600 px-4 py-2"
            >
              <Text className="text-sm font-bold text-white">Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => handleToggleDone(item.id)}
              className={`mb-2 mr-2 rounded-lg px-4 py-2 ${
                item.completed ? 'bg-amber-600' : 'bg-emerald-600'
              }`}
            >
              <Text className="text-sm font-bold text-white">
                {item.completed ? 'Undo' : 'Done'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => handleDeleteGoal(item.id)}
              className="mb-2 rounded-lg bg-red-600 px-4 py-2"
            >
              <Text className="text-sm font-bold text-white">Delete</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-[#f8f8f4]">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 px-4 pt-2"
      >
        <View className="absolute -right-12 -top-14 h-48 w-48 rounded-full bg-orange-200/60" />
        <View className="absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-sky-200/50" />

        <View className="mb-3 overflow-hidden rounded-3xl shadow-sm">
          <LinearGradient
            colors={['#0f766e', '#155e75', '#1d4ed8']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            className="p-4"
          >
            <Text className="mb-1 text-xs font-extrabold uppercase tracking-[2px] text-emerald-100">
              Assignment 1
            </Text>
            <Text className="text-3xl font-black text-slate-50">Goal Manager</Text>
            <Text className="mb-3 mt-1 text-sm text-sky-100">
              Turn your daily intentions into visible progress.
            </Text>

            <View className="mb-3 rounded-2xl border border-white/25 bg-white/15 p-3">
              <View className="mb-2 flex-row items-center justify-between">
                <Text className="text-xs font-extrabold uppercase tracking-widest text-white">
                  Completion
                </Text>
                <Text className="text-xs font-extrabold text-white">
                  {completionPercent}%
                </Text>
              </View>
              <View className="h-2 overflow-hidden rounded-full bg-white/25">
                <LinearGradient
                  colors={['#34d399', '#fde047']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={{
                    height: '100%',
                    width: `${Math.max(completionPercent, goals.length ? 6 : 0)}%`,
                  }}
                />
              </View>
              <Text className="mt-2 text-xs text-cyan-100">
                {goals.length === 0
                  ? 'Start by adding your first mission.'
                  : pendingCount === 0
                    ? 'Perfect streak. Everything is complete.'
                    : `${pendingCount} mission${pendingCount > 1 ? 's' : ''} left.`}
              </Text>
            </View>

            <View className="flex-row">
              <View className="mr-2 flex-1 rounded-xl border border-white/25 bg-white/15 py-2">
                <Text className="text-center text-xl font-black text-white">{goals.length}</Text>
                <Text className="text-center text-xs font-bold text-sky-100">Total</Text>
              </View>
              <View className="mr-2 flex-1 rounded-xl border border-white/25 bg-white/15 py-2">
                <Text className="text-center text-xl font-black text-white">{pendingCount}</Text>
                <Text className="text-center text-xs font-bold text-sky-100">Pending</Text>
              </View>
              <View className="flex-1 rounded-xl border border-white/25 bg-white/15 py-2">
                <Text className="text-center text-xl font-black text-white">{completedCount}</Text>
                <Text className="text-center text-xs font-bold text-sky-100">Done</Text>
              </View>
            </View>
          </LinearGradient>
        </View>

        <Text className="text-xl font-black text-slate-900">Mission Board</Text>
        <Text className="mb-2 text-sm text-slate-500">
          Create, edit, and track your goals in one place.
        </Text>

        <View className="mb-3 rounded-2xl border border-orange-100 bg-white p-3">
          <TextInput
            value={goalInput}
            onChangeText={setGoalInput}
            placeholder="Type your next goal..."
            placeholderTextColor="#94a3b8"
            className="mb-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-base text-slate-900"
          />
          <TouchableOpacity activeOpacity={0.88} onPress={handleAddGoal}>
            <LinearGradient
              colors={['#ea580c', '#f59e0b']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              className="items-center rounded-xl py-3"
            >
              <Text className="text-sm font-extrabold uppercase tracking-wide text-white">
                Add Goal
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <View className="mb-3 flex-row">
          <View className="mr-2 flex-1">{renderFilterButton('all', 'All')}</View>
          <View className="mr-2 flex-1">{renderFilterButton('pending', 'Pending')}</View>
          <View className="flex-1">{renderFilterButton('done', 'Done')}</View>
        </View>

        <FlatList
          data={filteredGoals}
          keyExtractor={(item) => item.id}
          renderItem={renderGoalItem}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View className="items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/60 px-5 py-10">
              <Text className="text-center text-base font-semibold text-slate-600">
                {getEmptyMessage()}
              </Text>
            </View>
          }
          contentContainerStyle={{ paddingBottom: 24, flexGrow: filteredGoals.length ? 0 : 1 }}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
