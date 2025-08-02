import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

const BANKS_KEY = 'banks';
// const { width, height } = Dimensions.get('window');

// --- Type Definitions ---
interface Bank {
  id: string;
  name: string;
  balance: number;
  createdAt: number;
  updatedAt?: number;
}

interface AddEditBankModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (name: string, balance: string) => void;
  editingBank: Bank | null;
}

interface DeleteConfirmationModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

// --- Reusable Components ---

const BankCard = ({ bank, onEdit, onDelete }: { bank: Bank; onEdit: () => void; onDelete: () => void; }) => {
  return (
    <View style={styles.bankCard}>
      <Pressable onPress={onEdit}>
        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <Text style={styles.bankName}>{bank.name}</Text>
            <TouchableOpacity onPress={onDelete} style={styles.deleteButton}>
              <Text style={styles.deleteButtonText}>X</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.cardBody}>
            <Text style={styles.bankBalance}>PKR {bank.balance.toFixed(2)}</Text>
          </View>
        </View>
      </Pressable>
    </View>
  );
};

const AddEditBankModal = ({ visible, onClose, onSave, editingBank }: AddEditBankModalProps) => {
  const [name, setName] = useState('');
  const [balance, setBalance] = useState('');

  React.useEffect(() => {
    if (editingBank) {
      setName(editingBank.name);
      setBalance(editingBank.balance.toString());
    } else {
      setName('');
      setBalance('');
    }
  }, [editingBank]);

  const handleSave = () => {
    onSave(name, balance);
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalHeading}>
            {editingBank ? 'Update Card' : 'Issue New Card'}
          </Text>
          <TextInput
            style={styles.input}
            placeholder="Card Name"
            placeholderTextColor="#888"
            value={name}
            onChangeText={setName}
          />
          <TextInput
            style={styles.input}
            placeholder="Initial Balance"
            placeholderTextColor="#888"
            keyboardType="numeric"
            value={balance}
            onChangeText={setBalance}
          />
          <View style={styles.modalButtons}>
            <Pressable style={[styles.button, styles.cancelButton]} onPress={onClose}>
              <Text style={styles.buttonText}>Cancel</Text>
            </Pressable>
            <Pressable style={[styles.button, styles.saveButton]} onPress={handleSave}>
              <Text style={styles.buttonText}>Save</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const DeleteConfirmationModal = ({ visible, onClose, onConfirm }: DeleteConfirmationModalProps) => {
  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalHeading}>Confirm Deletion</Text>
          <Text style={styles.deleteConfirmationText}>
            Are you sure you want to delete this card? All associated transactions will be lost.
          </Text>
          <View style={styles.modalButtons}>
            <Pressable style={[styles.button, styles.cancelButton]} onPress={onClose}>
              <Text style={styles.buttonText}>Cancel</Text>
            </Pressable>
            <Pressable style={[styles.button, styles.deleteConfirmButton]} onPress={onConfirm}>
              <Text style={styles.buttonText}>Delete</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};


// --- Main Screen Component ---

export default function BanksScreen() {
  const [banks, setBanks] = useState<Bank[]>([]);
  const [addEditModalVisible, setAddEditModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [editingBank, setEditingBank] = useState<Bank | null>(null);
  const [bankToDelete, setBankToDelete] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadBanks();
    }, [])
  );

  const loadBanks = async () => {
    try {
      const data = await AsyncStorage.getItem(BANKS_KEY);
      setBanks(data ? JSON.parse(data) : []);
    } catch (e) {
      console.error("Failed to load banks.", e);
    }
  };

  const saveBanks = async (newBanks: Bank[]) => {
    try {
      setBanks(newBanks);
      await AsyncStorage.setItem(BANKS_KEY, JSON.stringify(newBanks));
    } catch (e) {
      console.error("Failed to save banks.", e);
    }
  };

  const handleOpenAddModal = () => {
    setEditingBank(null);
    setAddEditModalVisible(true);
  };

  const handleOpenEditModal = (bank: Bank) => {
    setEditingBank(bank);
    setAddEditModalVisible(true);
  };

  const handleOpenDeleteModal = (id: string) => {
    setBankToDelete(id);
    setDeleteModalVisible(true);
  };

  const handleSaveBank = (name: string, balance: string) => {
    const parsedBalance = parseFloat(balance);
    if (!name || isNaN(parsedBalance)) {
      alert("Please enter a valid name and balance.");
      return;
    }

    if (editingBank) {
      const updated = banks.map((b) =>
        b.id === editingBank.id
          ? { ...b, name, balance: parsedBalance, updatedAt: Date.now() }
          : b
      );
      saveBanks(updated);
    } else {
      const newBank: Bank = {
        id: Date.now().toString(),
        name,
        balance: parsedBalance,
        createdAt: Date.now(),
      };
      saveBanks([...banks, newBank]);
    }
    setAddEditModalVisible(false);
    setEditingBank(null);
  };

  const handleDeleteConfirm = async () => {
    if (bankToDelete) {
      const updatedBanks = banks.filter((b) => b.id !== bankToDelete);
      await saveBanks(updatedBanks);
      const txKey = `transactions-${bankToDelete}`;
      await AsyncStorage.removeItem(txKey);
      setDeleteModalVisible(false);
      setBankToDelete(null);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Your Digital Vault</Text>
      <FlatList
        data={banks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <BankCard
            bank={item}
            onEdit={() => handleOpenEditModal(item)}
            onDelete={() => handleOpenDeleteModal(item.id)}
          />
        )}
        contentContainerStyle={styles.listContent}
      />

      <TouchableOpacity style={styles.addButton} onPress={handleOpenAddModal}>
        <Text style={styles.addButtonText}>+ Add New Card</Text>
      </TouchableOpacity>

      <AddEditBankModal
        visible={addEditModalVisible}
        onClose={() => setAddEditModalVisible(false)}
        onSave={handleSaveBank}
        editingBank={editingBank}
      />

      <DeleteConfirmationModal
        visible={deleteModalVisible}
        onClose={() => setDeleteModalVisible(false)}
        onConfirm={handleDeleteConfirm}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    padding: 16,
    paddingTop: 40,
  },
  heading: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginVertical: 20,
    fontFamily: 'monospace',
    textShadowColor: '#38ef7d',
    textShadowOffset: { width: -1, height: 1 },
    textShadowRadius: 10,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  bankCard: {
    marginVertical: 10,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  cardContent: {
    padding: 20,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  bankName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    fontFamily: 'monospace',
  },
  deleteButton: {
    padding: 5,
  },
  deleteButtonText: {
    color: '#ff4757',
    fontSize: 18,
    fontWeight: 'bold',
  },
  cardBody: {},
  bankBalance: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    fontFamily: 'monospace',
  },
  addButton: {
    position: 'absolute',
    bottom: 30,
    left: '50%',
    marginLeft: -100,
    width: 200,
    backgroundColor: '#38ef7d',
    padding: 15,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#38ef7d',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 15,
    elevation: 10,
  },
  addButtonText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 16,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    padding: 20,
    borderRadius: 16,
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#00f2ff',
  },
  modalHeading: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 20,
    textAlign: 'center',
    fontFamily: 'monospace',
  },
  input: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderColor: '#00f2ff',
    borderWidth: 1,
    borderRadius: 10,
    padding: 15,
    marginVertical: 10,
    color: '#fff',
    fontSize: 16,
    fontFamily: 'monospace',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 20,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginHorizontal: 10,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 16,
  },
  cancelButton: {
    borderColor: '#ff4757',
  },
  saveButton: {
    borderColor: '#00f2ff',
    backgroundColor: 'rgba(0, 242, 255, 0.2)',
  },
  deleteConfirmationText: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
    fontFamily: 'monospace',
    lineHeight: 22,
  },
  deleteConfirmButton: {
    borderColor: '#ff4757',
    backgroundColor: 'rgba(255, 71, 87, 0.2)',
  },
});