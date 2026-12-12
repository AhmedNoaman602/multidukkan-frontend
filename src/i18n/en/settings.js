export default {
    title: 'Settings',
    loadFailed: 'Something went wrong loading the data.',

    tabs: {
        stores: 'Stores',
        users: 'Users & Permissions',
        warehouses: 'Warehouses',
        units: 'Units',
        security: 'Security',
        appearance: 'Appearance',
    },

    appearance: {
        theme: 'Colour theme',
        themeDescription: 'Saved on this device only, so each device can have its own theme.',
        themes: { dark: 'Dark', grey: 'Grey', light: 'Off-white' },
        language: 'Language',
    },

    security: {
        signOutAll: 'Sign out of all devices',
        signOutAllDescription: 'Ends every session signed in with your account — every phone and computer, including this one. Use this if a device is lost or stolen.',
        signOutAllConfirm: 'Sign out of all devices?',
        signingOut: 'Signing out…',
        signedOut: 'Signed out of {count} sessions.',
        signOutFailed: 'Something went wrong signing out of all devices.',
    },

    users: {
        teamMembers: 'Team Members',
        addUser: '+ Add User',
        newTeamMember: 'New Team Member',
        role: 'Role',
        createUser: 'Create User',
        empty: 'No team members yet.',
        deleteUser: 'Delete User',
        deleteWarning: 'This user will permanently lose access to the system.',
        created: 'User created successfully.',
        createFailed: 'Something went wrong creating the user.',
        deleted: 'User deleted successfully.',
        deleteFailed: 'Something went wrong deleting the user.',
    },

    staffPermissions: {
        title: 'Staff permissions',
        description: 'What store staff are allowed to do. You and store managers can always do these.',
    },

    staffCashRefunds: {
        title: 'Staff cash refunds',
        onDescription: 'Staff can refund payments and give cash for returns.',
        offDescription: 'Only you and store managers can refund payments or give cash for returns. Staff can still give store credit.',
        turnedOn: 'Staff can give cash refunds again.',
        turnedOff: 'Staff cash refunds are turned off.',
        saveFailed: 'Something went wrong saving the setting.',
    },

    stores: {
        addStore: '+ Add Store',
        newStore: 'New Store',
        storeNameRequired: 'Store name *',
        createStore: 'Create Store',
        empty: 'No stores yet.',
        deleteStore: 'Delete Store',
        deleteWarning: 'All warehouses and transactions linked to this store will be affected.',
        created: 'Store created successfully.',
        createFailed: 'Something went wrong creating the store.',
        deleted: 'Store deleted successfully.',
        deleteFailed: 'Something went wrong deleting the store.',
    },

    warehouses: {
        addWarehouse: '+ Add Storage Warehouse',
        newWarehouse: 'New Storage Warehouse',
        warehouseName: 'Warehouse name',
        yourStore: 'Your store',
        createWarehouse: 'Create Warehouse',
        empty: 'No warehouses yet.',
        deleteWarehouse: 'Delete Warehouse',
        deleteWarning: 'All stock in this warehouse will be affected.',
        created: 'Warehouse created successfully.',
        createFailed: 'Something went wrong creating the warehouse.',
        deleted: 'Warehouse deleted successfully.',
        deleteFailed: 'Something went wrong deleting the warehouse.',
    },

    units: {
        addUnit: '+ Add Unit',
        newUnit: 'New Unit',
        unitName: 'Unit name',
        unitNamePlaceholder: 'e.g. meter, kilo, box',
        addUnitSubmit: 'Add Unit',
        empty: 'No units yet.',
        deleteUnit: 'Delete Unit',
        createFailed: 'Something went wrong creating the unit.',
        deleted: 'Unit deleted successfully.',
        deleteFailed: 'Something went wrong deleting the unit.',
    },
}
