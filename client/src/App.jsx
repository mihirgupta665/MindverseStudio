
import { Route, Routes } from "react-router-dom"
import Home from "./pages/Home";
import Layout from "./pages/Layout";
import Dashboard from "./pages/Dashboard";
import BlogTitles from "./pages/BlogTitles";
import WriteArticles from "./pages/WriteArticles";

const app = () => {
    return (
        <div>
            <Routes>
                <Route path="/" element={<Home />} /> 
                <Route path="/ai" element={<Layout />} >
                    <Route index element={<Dashboard />} />
                    <Route path="write-article" element={<WriteArticles />} />
                    <Route path="blog-titles" element={<BlogTitles />} />
                </Route>
            </Routes>
        </div>
    )
}

export default app;