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
  cloudStatus: 'Local only',
  user: null,
  household: null
};

let syncTimer = null;

export const useStore = create(
  persist(
    (set, get) => ({
      ...initialState,

      setCloudStatus: (status) => set({ cloudStatus: status }),

      // Auth functions
      login: async (email, password) => {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        return data.user;
      },

      signup: async (email, password, name) => {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        // Create profile
        if (data.user) {
          await supabase.from('profiles').upsert({ id: data.user.id, name });
        }
        return data.user;
      },

      logout: async () => {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
        set({ user: null, household: null });
      },

      setUser: (user) => set({ user }),

      setHousehold: (household) => set({ household }),

      createHousehold: async (name) => {
        if (!get().user) throw new Error('Not logged in');
        const inviteCode = generateId();
        const { data, error } = await supabase
          .from('households')
          .insert({ name, invite_code: inviteCode, created_by: get().user.id })
          .select()
          .single();
        if (error) throw error;
        // Add user to household
        await supabase.from('user_households').insert({ user_id: get().user.id, household_id: data.id, role: 'admin' });
        set({ household: data });
        await get().loadHouseholdMembers();
        get().initCloud();
        return data;
      },

      joinHousehold: async (inviteCode) => {
        if (!get().user) throw new Error('Not logged in');
        const { data: household, error } = await supabase
          .from('households')
          .select('*')
          .eq('invite_code', inviteCode)
          .single();
        if (error) throw error;
        // Add user to household
        await supabase.from('user_households').insert({ user_id: get().user.id, household_id: household.id, role: 'member' });
        set({ household });
        await get().loadHouseholdMembers();
        get().initCloud();
        return household;
      },

      loadHousehold: async () => {
        if (!get().user) return;
        const { data, error } = await supabase
          .from('user_households')
          .select('household_id, households(*)')
          .eq('user_id', get().user.id)
          .single();
        if (error) {
          // No household yet
          set({ household: null });
          return;
        }
        set({ household: data.households });
        await get().loadHouseholdMembers();
        get().initCloud(); // Load data after household is set
      },

      loadHouseholdMembers: async () => {
        if (!get().household) return;
        const { data, error } = await supabase
          .from('user_households')
          .select('user_id, role, profiles(name)')
          .eq('household_id', get().household.id);
        if (error) return;
        const users = {};
        data.forEach(item => {
          users[item.user_id] = { id: item.user_id, name: item.profiles?.name || item.user_id, role: item.role };
        });
        set({ users });
        // Set activeUser to current user if not set
        if (!get().activeUser || !users[get().activeUser]) {
          set({ activeUser: get().user.id });
        }
      },

      initAuth: () => {
        supabase.auth.onAuthStateChange(async (event, session) => {
          if (session?.user) {
            get().setUser(session.user);
            await get().loadHousehold();
          } else {
            set({ user: null, household: null });
          }
        });
      },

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
              household_id: get().household?.id || config.householdId,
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
            .eq('household_id', get().household?.id || config.householdId)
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
