import { packagesAPI } from './api';
import { localDB } from './localStorage';

class SyncService {
  constructor() {
    this.isSyncing = false;
    this.listeners = [];
  }

  addListener(callback) {
    this.listeners.push(callback);
  }

  removeListener(callback) {
    this.listeners = this.listeners.filter(listener => listener !== callback);
  }

  notifyListeners(status) {
    this.listeners.forEach(listener => listener(status));
  }

  async syncWithServer() {
    if (this.isSyncing) {
      console.log('Sync already in progress');
      return { success: false, message: 'Sync already in progress' };
    }

    const pendingSync = localDB.getPendingSync();
    if (pendingSync.length === 0) {
      console.log('No pending changes to sync');
      return { success: true, message: 'No changes to sync' };
    }

    try {
      this.isSyncing = true;
      this.notifyListeners({ status: 'syncing', progress: 0 });

      console.log(`Syncing ${pendingSync.length} changes...`);
      
      const response = await packagesAPI.sync(pendingSync);
      
      if (response.data.synced.length > 0) {
        localDB.clearPendingSync();
        console.log(`Successfully synced ${response.data.synced.length} packages`);
        
        // Update local storage with fresh data
        try {
          const courierId = localStorage.getItem('courier_id');
          const freshData = await packagesAPI.getAll({ courier_id: courierId });
          localDB.savePackages(freshData.data);
        } catch (err) {
          console.error('Failed to refresh local data:', err);
        }
      }

      if (response.data.conflicts && response.data.conflicts.length > 0) {
        console.warn(`Conflicts detected for packages: ${response.data.conflicts.join(', ')}`);
      }

      this.isSyncing = false;
      this.notifyListeners({ 
        status: 'completed', 
        progress: 100,
        synced: response.data.synced,
        conflicts: response.data.conflicts || []
      });

      return {
        success: true,
        synced: response.data.synced,
        conflicts: response.data.conflicts || []
      };

    } catch (error) {
      console.error('Sync failed:', error);
      this.isSyncing = false;
      this.notifyListeners({ 
        status: 'error', 
        message: error.message 
      });

      return {
        success: false,
        message: error.message || 'Sync failed'
      };
    }
  }

  async retryFailedSync() {
    console.log('Retrying failed sync...');
    return this.syncWithServer();
  }

  getPendingChangesCount() {
    return localDB.getPendingSync().length;
  }
}

export const syncService = new SyncService();
export default syncService;