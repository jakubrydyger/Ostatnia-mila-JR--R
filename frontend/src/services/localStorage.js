const PACKAGES_KEY = 'local_packages';
const PENDING_KEY = 'pending_sync';

export const localDB = {
  savePackages(packages) {
    localStorage.setItem(PACKAGES_KEY, JSON.stringify(packages));
  },

  getPackages() {
    const data = localStorage.getItem(PACKAGES_KEY);
    return data ? JSON.parse(data) : [];
  },

  updateStatus(packageId, newStatus) {
    const packages = this.getPackages();
    const pkg = packages.find(p => p.id === packageId);
    if (pkg) {
      pkg.status = newStatus;
      this.savePackages(packages);

      const pending = this.getPending();
      pending.push({ package_id: packageId, status: newStatus });
      localStorage.setItem(PENDING_KEY, JSON.stringify(pending));
    }
  },

  getPending() {
    const data = localStorage.getItem(PENDING_KEY);
    return data ? JSON.parse(data) : [];
  },

  clearPending() {
    localStorage.setItem(PENDING_KEY, '[]');
  }
};