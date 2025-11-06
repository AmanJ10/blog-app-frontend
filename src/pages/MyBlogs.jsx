import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import BlogCard from "../components/BlogCard";
import { useAuth } from "../contexts/AuthContext";
import { format } from "date-fns";
import Button from "../components/Button";

const MyBlogs = () => {
  const { action } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [photos, setPhotos] = useState([]);
  const [content, setContent] = useState("");
  const [blogs, setBlogs] = useState([]);
  const { user } = useAuth();
  const [categoryList, setCategoryList] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const backendURL = process.env.REACT_APP_BACKEND_URL;

  const handleUploadPhotos = (e) => {
    const files = Array.from(e.target.files);
    const filePreviews = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file), // ✅ create once
    }));
    setPhotos((prev) => [...prev, ...filePreviews]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const formData = new FormData();

      const blogData = {
        title,
        content,
        categories: selectedCategories.map((id) => ({ id })),
      };
      formData.append(
        "blog",
        new Blob([JSON.stringify(blogData)], { type: "application/json" })
      );

      photos.forEach(({ file }) => {
        formData.append("images", file);
      });

      const res = await axios.post(`${backendURL}/blogs`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        withCredentials: true,
      });

      alert("Blog Created!");
      navigate("/blogs");
    } catch (err) {
      console.error("Error creating blog:", err);
      alert("Failed to create blog");
    }
  };

  const fetchBlogs = async () => {
    try {
      const res = await axios.get(`${backendURL}/blogs/user/${user.id}`);
      console.log("Blogs fetched", res.data);
      setBlogs(res.data);
    } catch (err) {
      console.error("Error fetching blogs", err);
    }
  };

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get(`${backendURL}/categories`);
        setCategoryList(res.data);
      } catch (err) {
        console.error("Error fetching categories", err);
      }
    };

    if (user) {
      fetchBlogs();
      fetchCategories();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [backendURL, user]);

  const handleDelete = async (blogId) => {
    try {
      await axios.delete(`${backendURL}/blogs/${blogId}`, {
        withCredentials: true,
      });
      setBlogs((prev) => prev.filter((blog) => blog.id !== blogId));
      alert("Blog deleted successfully.");
    } catch (err) {
      console.error("Error deleting blog", err);
      alert("Failed to delete blog.");
    }
  };

  return (
    <div className="p-4">
      {action !== "new" ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
            {blogs.map((blog, ind) => (
              <BlogCard
                key={ind}
                title={blog.title}
                category={blog.categories}
                author={blog.author.username || ""}
                date={format(new Date(blog.createdAt), "dd MMM yyyy")}
                image={
                  blog.images && blog.images.length > 0
                    ? blog.images[0].imageUrl
                    : null
                }
                onClick={() => {
                  navigate(`/blog/${blog.id}`);
                }}
                onEdit={() => navigate(`/account/myblogs/edit/${blog.id}`)} // 👈 EDIT route
                onDelete={() => handleDelete(blog.id)} // 👈 NEW
              />
            ))}
          </div>

          <div className="text-center pb-8">
            <Link
              to={"/account/myblogs/new"}
              className="bg-black text-white py-2 px-6 rounded-full inline-flex gap-1"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="w-6 h-6"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 4.5v15m7.5-7.5h-15"
                />
              </svg>
              Add New Blog
            </Link>
          </div>
        </>
      ) : (
        <form className="max-w-3xl mx-auto" onSubmit={handleSubmit}>
          <h2 className="text-2xl mt-4">Blog Title</h2>
          <input
            type="text"
            placeholder="A journey through Spiti Valley"
            className="w-full border my-1 py-2 px-3 rounded-2xl"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <h2 className="text-2xl mt-4">Categories</h2>
          <div className="flex flex-wrap gap-2 my-2">
            {categoryList.map((cat) => (
              <label
                key={cat.id}
                className="flex items-center gap-2 text-sm bg-gray-100 px-3 py-1 rounded-full cursor-pointer"
              >
                <input
                  type="checkbox"
                  value={cat.id}
                  checked={selectedCategories.includes(cat.id)}
                  onChange={(e) => {
                    const id = parseInt(e.target.value);
                    if (e.target.checked) {
                      setSelectedCategories((prev) => [...prev, id]);
                    } else {
                      setSelectedCategories((prev) =>
                        prev.filter((c) => c !== id)
                      );
                    }
                  }}
                />
                {cat.categoryName}
              </label>
            ))}
          </div>

          <h2 className="text-2xl mt-4">Photos</h2>
          <input
            type="file"
            multiple
            onChange={handleUploadPhotos}
            className="mt-2 mb-4"
          />
          {photos.map((photo, idx) => (
            <img
              key={idx}
              src={photo.preview} // ✅ stable preview URL
              alt="Uploaded"
              className="h-32 w-full object-cover rounded-2xl"
            />
          ))}

          <h2 className="text-2xl mt-4">Blog Content</h2>
          <textarea
            rows={8}
            className="w-full border my-1 py-2 px-3 rounded-2xl"
            placeholder="Write your experience here..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />

          <Button
            className="mt-6 bg-black text-white py-2 px-6 rounded-full"
            label="Publish Blog"
            onClick={handleSubmit}
          />
        </form>
      )}
    </div>
  );
};

export default MyBlogs;
