import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Button from "../components/Button";

const EditBlogPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [photos, setPhotos] = useState([]); // { preview, file, existingId? }
  const [categoryList, setCategoryList] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const backendURL = process.env.REACT_APP_BACKEND_URL;

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const res = await axios.get(`${backendURL}/blogs/${id}`, {
          withCredentials: true,
        });
        const blog = res.data;

        setTitle(blog.title);
        setContent(blog.content);
        setPhotos(
          (blog.images || []).map((img) => ({
            preview: img.imageUrl,
            file: null,
            existingId: img.id, // 👈 track existing image id
          }))
        );
        setSelectedCategories(blog.categories.map((cat) => cat.id));
      } catch (err) {
        console.error("Failed to fetch blog", err);
      }
    };

    const fetchCategories = async () => {
      try {
        const res = await axios.get(`${backendURL}/categories`);
        setCategoryList(res.data);
      } catch (err) {
        console.error("Error fetching categories", err);
      }
    };

    fetchBlog();
    fetchCategories();
  }, [backendURL, id]);

  // handle new uploads
  const handleUploadPhotos = (e) => {
    const files = Array.from(e.target.files);
    const filePreviews = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setPhotos((prev) => [...prev, ...filePreviews]);
  };

  // handle removing an existing or new photo
  const handleRemovePhoto = (idx) => {
    setPhotos((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const formData = new FormData();

      const blogData = {
        title,
        content,
        categories: selectedCategories.map((id) => ({ id })),
        // send existing images that are still kept
        images: photos
          .filter((p) => p.existingId && !p.file)
          .map((p) => ({ id: p.existingId, imageUrl: p.preview })),
      };

      formData.append(
        "blog",
        new Blob([JSON.stringify(blogData)], { type: "application/json" })
      );

      // append only new files
      photos.forEach(({ file }) => {
        if (file) {
          formData.append("images", file);
        }
      });

      await axios.put(`${backendURL}/blogs/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
        withCredentials: true,
      });

      alert("Blog updated!");
      navigate("/account/myblogs");
    } catch (err) {
      alert("Failed to update blog");
      console.error(err);
    }
  };

  return (
    <form className="max-w-3xl mx-auto p-4 mt-20" onSubmit={handleSubmit}>
      <h2 className="text-2xl mt-4">Edit Blog Title</h2>
      <input
        type="text"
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
                  setSelectedCategories((prev) => prev.filter((c) => c !== id));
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
      <div className="grid grid-cols-3 gap-2">
        {photos.map((photo, idx) => (
          <div key={idx} className="relative">
            <img
              src={photo.preview}
              alt="Uploaded"
              className="h-32 w-full object-cover rounded-2xl"
            />
            <button
              type="button"
              className="absolute top-1 right-1 bg-red-600 text-white px-2 rounded"
              onClick={() => handleRemovePhoto(idx)}
            >
              ×
            </button>
          </div>
        ))}
      </div>

      <h2 className="text-2xl mt-4">Blog Content</h2>
      <textarea
        rows={8}
        className="w-full border my-1 py-2 px-3 rounded-2xl"
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />

      <Button
        className="mt-6 bg-black text-white py-2 px-6 rounded-full"
        label="Update Blog"
        onClick={handleSubmit}
      />
    </form>
  );
};

export default EditBlogPage;
