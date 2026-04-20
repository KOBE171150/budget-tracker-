import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { supabase, config } from '../lib/supabase';

function generateId() { return Math.random().toString(36).substr(2, 9); }

// Normalization function used in both local load and cloud sync
function normalizeData(parsed) {
  if (!parsed || typeof parsed !== 'object') return null;
  if (parsed.list) parsed.list.forEach(i => { if (i.done && !i.dateBought) i.dateBought = new Date().toISOString(); });
  if (!parsed.budgetTabMode) parsed.budgetTabMode = 'current';
  if (!parsed.historyDate) parsed.historyDate = new Date().toISOString();
  if (!Array.isArray(parsed.chat)) parsed.chat = [];
  parsed.chat = parsed.chat.map((msg) => ({
    ...msg,
    id: msg.id || generateId(),
    uid: msg.uid || 'A',
    t: msg.t || Date.now(),
    imgs: Array.isArray(msg.imgs) ? msg.imgs : []
  }));
  return parsed;
}

const initialState = {
  activeUser: 'A',
  budgetTabMode: 'current',
  historyDate: new Date().toISOString(),
  budget: {
    total: 300000,
    savings: 50000,
    fixed: [
      { id: generateId(), name: 'Rent', icon: '🏠', amt: 100000 },
      { id: generateId(), name: 'Utilities', icon: '⚡', amt: 15000 }
    ]
  },
  list: [
    { id: generateId(), name: 'Milk', price: 200, by: 'A', done: false, doneBy: null }
  ],
  emerg: [],
  chat: [],
  users: {
    A: { id: 'A', name: 'Account 1' },
    B: { id: 'B', name: 'Account 2' }
  },
  cloudStatus: 'Local only'
};

let syncTimer = null;

export const useStore = create(
  persist(
    (set, get) => ({
      ...initialState,

      setCloudStatus: (status) => set({ cloudStatus: status }),

      updateState: (mod) => {
        set((state) => ({ ...state, ...mod }));
        get().queueRemoteSave();
      },

      addItem: (name, price) => {
        const newItem = { id: generateId(), name, price, by: get().activeUser, done: false, doneBy: null };
        set((state) => ({ list: [...state.list, newItem] }));
        get().queueRemoteSave();
      },

      toggleItem: (id) => {
        set((state) => {
          const newList = state.list.map(i => {
            if (i.id === id) {
              const isNowDone = !i.done;
              return { 
                ...i, 
                done: isNowDone, 
                doneBy: isNowDone ? state.activeUser : null,
                dateBought: isNowDone ? new Date().toISOString() : null 
              };
            }
            return i;
          });
          return { list: newList };
        });
        get().queueRemoteSave();
      },

      deleteItem: (id) => {
        set((state) => ({ list: state.list.filter(i => i.id !== id) }));
        get().queueRemoteSave();
      },

      addEmergency: (name, amt) => {
        const item = { id: generateId(), name, amt, date: new Date().toISOString(), by: get().activeUser };
        set((state) => ({ emerg: [...state.emerg, item] }));
        get().queueRemoteSave();
      },

      queueRemoteSave: () => {
        if (!supabase) return;
        set({ cloudStatus: 'Syncing...' });
        clearTimeout(syncTimer);
        syncTimer = setTimeout(async () => {
          try {
            const dataToSave = {
              activeUser: get().activeUser,
              budgetTabMode: get().budgetTabMode,
              historyDate: get().historyDate,
              budget: get().budget,
              list: get().list,
              emerg: get().emerg,
              chat: get().chat,
              users: get().users
            };
            const payload = {
              household_id: config.householdId,
              data: dataToSave,
              updated_at: new Date().toISOString()
            };
            const { error } = await supabase.from('app_state').upsert(payload, { onConflict: 'household_id' });
            if (error) throw error;
            get().setCloudStatus('Saved to cloud');
          } catch (err) {
            console.error('Save error', err);
            get().setCloudStatus('Sync error');
          }
        }, 500);
      },

      initCloud: async () => {
        if (!supabase) return;
        get().setCloudStatus('Connecting...');
        try {
          const { data, error } = await supabase
            .from('app_state')
            .select('data')
            .eq('household_id', config.householdId)
            .maybeSingle();
          if (error) throw error;
          
          if (data && data.data) {
            const remoteState = normalizeData(data.data);
            if (remoteState) {
              set((state) => ({ ...state, ...remoteState, activeUser: remoteState.activeUser || state.activeUser }));
            }
          } else {
            get().queueRemoteSave();
          }
          get().setCloudStatus('Cloud sync on');
        } catch (err) {
          console.error(err);
          get().setCloudStatus('Sync error');
        }
      }
    }),
    {
      name: 'fam_v5_react',
      partialize: (state) => ({
        activeUser: state.activeUser,
        budgetTabMode: state.budgetTabMode,
        historyDate: state.historyDate,
        budget: state.budget,
        list: state.list,
        emerg: state.emerg,
        chat: state.chat,
        users: state.users
      })
    }
  )
);
