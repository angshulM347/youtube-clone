// Plain validation helpers shared by controllers.
// Each validator returns an object of { field: message }; empty means valid.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const USERNAME_RE = /^[a-zA-Z0-9_.]{3,30}$/;
const URL_RE = /^https?:\/\/[^\s]+$/i;

export const isValidUrl = (value) => typeof value === "string" && URL_RE.test(value.trim());

export const validateRegister = ({ username, email, password }) => {
  const errors = {};
  if (!username || !username.trim()) errors.username = "Username is required";
  else if (!USERNAME_RE.test(username.trim()))
    errors.username = "Username must be 3-30 characters: letters, numbers, _ or .";

  if (!email || !email.trim()) errors.email = "Email is required";
  else if (!EMAIL_RE.test(email.trim())) errors.email = "Enter a valid email address";

  if (!password) errors.password = "Password is required";
  else if (password.length < 6) errors.password = "Password must be at least 6 characters";
  else if (!/[A-Za-z]/.test(password) || !/\d/.test(password))
    errors.password = "Password must contain at least one letter and one number";

  return errors;
};

export const validateLogin = ({ email, password }) => {
  const errors = {};
  if (!email || !email.trim()) errors.email = "Email is required";
  else if (!EMAIL_RE.test(email.trim())) errors.email = "Enter a valid email address";
  if (!password) errors.password = "Password is required";
  return errors;
};

export const validateChannel = ({ channelName, description, channelBanner, channelAvatar }) => {
  const errors = {};
  if (!channelName || channelName.trim().length < 3)
    errors.channelName = "Channel name must be at least 3 characters";
  else if (channelName.trim().length > 50)
    errors.channelName = "Channel name must be 50 characters or fewer";
  if (description && description.length > 1000)
    errors.description = "Description must be 1000 characters or fewer";
  if (channelBanner && !isValidUrl(channelBanner))
    errors.channelBanner = "Banner must be a valid http(s) URL";
  if (channelAvatar && !isValidUrl(channelAvatar))
    errors.channelAvatar = "Avatar must be a valid http(s) URL";
  return errors;
};

// partial = true when updating, so missing fields are allowed.
export const validateVideo = (data, partial = false) => {
  const errors = {};
  const { title, videoUrl, thumbnailUrl, category, description } = data;

  if (!partial || title !== undefined) {
    if (!title || title.trim().length < 3) errors.title = "Title must be at least 3 characters";
    else if (title.trim().length > 100) errors.title = "Title must be 100 characters or fewer";
  }
  if (!partial || videoUrl !== undefined) {
    if (!isValidUrl(videoUrl)) errors.videoUrl = "Video URL must be a valid http(s) URL";
  }
  if (!partial || thumbnailUrl !== undefined) {
    if (!isValidUrl(thumbnailUrl)) errors.thumbnailUrl = "Thumbnail URL must be a valid http(s) URL";
  }
  if (!partial || category !== undefined) {
    if (!category || !category.trim()) errors.category = "Category is required";
  }
  if (description && description.length > 5000)
    errors.description = "Description must be 5000 characters or fewer";
  return errors;
};

export const hasErrors = (errors) => Object.keys(errors).length > 0;
