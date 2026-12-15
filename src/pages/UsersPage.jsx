import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
   addUser,
  deleteUserThunk,
  fetchUsers,
  selectVisibleUsers,
  setQuery,
  setRoleFilter,
  toggleSort,
  toggleUserStatus,
  updateUser,
} from "../redux-toolkit/Reducers/usersSlice";
import {  PlusIcon, UsersIcon } from "../components/ui/icons/icons";
import UserCards from "../components/ui/Usercards";
import UserModal from "../components/ui/Usermodal";
import UsersTable from "../components/ui/UserTable";
import UsersToolbar from "../components/ui/Userstoolbar";
import {
  addUser as addUserApi,
  updateUser as updateUserApi,
} from "../APIS/users.api";

export default function UsersPage() {


  const userss = useSelector(selectVisibleUsers);

  const usersState = useSelector((s) => s.users);


  const dispatch = useDispatch();
  const { status, query, roleFilter, sortAsc } = useSelector((s) => s.users);
  const users = useSelector(selectVisibleUsers);
  const loading = status === "idle" || status === "loading";

  const [modal, setModal] = useState({ open: false, user: null });
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("users-page-theme") || "dark";
    } catch {
      return "dark";
    }
  });



  
 
  const closeModal = () => setModal({ open: false, user: null });

  useEffect(() => {
    if (status === "idle") dispatch(fetchUsers());
  }, [status, dispatch]);

  const actions = {
    onEdit: (user) => setModal({ open: true, user }),
    onToggle: (id) => dispatch(toggleUserStatus(id)),
    onDelete: (id) => {
      if (window.confirm("Delete this user?")) dispatch(deleteUserThunk(id));
    },
  };

 const saveUser = async (data) => {
  try {
    if (modal.user) {
  const { password, ...changes } = data;

  dispatch(
    updateUser({
      id: modal.user.id,
      changes: password ? { ...changes, password } : changes,
    })
  );

  closeModal();
  return;
}

    const response = await addUserApi(data);


    await dispatch(fetchUsers()).unwrap();

    closeModal();
  } catch (error) {
  
  alert(
    JSON.stringify(error.response?.data, null, 2) ||
    "Failed to save user"
  );
}
};



  //Verified
  const handleToggleVerification = async (user) => {
        try {
    const response = await updateUserApi(user._id, {
      isVerified: !user.isVerified,
      
    });
     

    dispatch(fetchUsers());
  } catch (error) {
  }
};
  return (
    <div data-theme={theme} className="app-theme min-h-screen bg-page p-3 sm:p-6">
      <div className="mx-auto max-w-full rounded-2xl bg-surface p-4 sm:p-8">
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
              <UsersIcon className="h-5 w-5" />
            </div>
            <h1 className="text-lg font-semibold text-white sm:text-xl">
              User Management
            </h1>
          </div>
          <div className="flex items-center gap-2">
           
            <button
            onClick={() => setModal({ open: true, user: null })}
            className="flex items-center gap-2 rounded-lg bg-indigo-500 px-3 py-2 text-sm font-medium text-white transition hover:bg-indigo-600 sm:px-4"
          >
            <PlusIcon className="h-4 w-4" />
            <span className="hidden sm:inline">Add User</span>
            <span className="sm:hidden">Add</span>
            </button>
          </div>
        </div>

        <UsersToolbar
          query={query}
          roleFilter={roleFilter}
          onQueryChange={(v) => dispatch(setQuery(v))}
          onRoleChange={(v) => dispatch(setRoleFilter(v))}
        />
        <UsersTable
          users={users}
          loading={loading}
          query={query}
          sortAsc={sortAsc}
          onToggleSort={() => dispatch(toggleSort())}
          actions={actions}
          onToggleVerification={handleToggleVerification}
        />
        <UserCards
          users={users}
          loading={loading}
          query={query}
          actions={actions}
        />
      </div>
      {modal.open && (
        <UserModal user={modal.user} onClose={closeModal} onSave={saveUser} />
      )}
    </div>
  );
}