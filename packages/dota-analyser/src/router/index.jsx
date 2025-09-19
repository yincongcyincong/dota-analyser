import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Eye from "../pages/Eye";

export default function Router() {
    return (
        <Routes>
            <Route path="eye" element={<Eye />} />
        </Routes>
    );
}