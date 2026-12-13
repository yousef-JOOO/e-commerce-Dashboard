import { createSlice } from "@reduxjs/toolkit";
import { getUser } from "../../APIS/users.api";


const initialState = {
    loading:false,
    userData:null,
    error:""
}



const  AuthSlice = createSlice({
    name:"auto-slice",
    initialState:initialState,
    // reducers:{
//         SetUser:(state,action)=>{
//             state.loading = false,
//             state.error = "",
//             state.userData = action.payload,
//             localStorage.setItem("token",state.token)
//         },
//         SetError:(state,action)=>{
//             state.loading = false,
//             state.error = action.payload||"Login filled",
//             state.userData =null
//         },


//         SetLoading:(state,action)=>{
//             state.loading = action.payload
// },
//         // SetLoading:(state,action)=>{
//         //     state.loading = action.payload || true
//         // },
//         SetLogout:(state)=>{
//             state.userData = null,
//             state.error = ""
//     }},
//     //     extraReducers:(builder)=>{
//     //         builder
//     //             .addCase()
        
//     // }



reducers: {
    SetUser: (state, action) => {
        state.loading = false;
        state.error = "";
        state.userData = action.payload;
    },

    SetError: (state, action) => {
        state.loading = false;
        state.error = action.payload || "Login failed";
        state.userData = null;
    },

    SetLoading: (state, action) => {
        state.loading = action.payload;
    },

    SetLogout: (state) => {
        state.userData = null;
        state.error = "";
        state.loading = false;
    }
}

})
export const {SetUser,SetError,SetLoading,SetLogout} = AuthSlice.actions;
export default AuthSlice.reducer
