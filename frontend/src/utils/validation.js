// Client-side validation mirrors the backend rules so users see errors instantly.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const USERNAME_RE = /^[a-zA-Z0-9_.]{3,30}$/;
const URL_RE = /^https?:\/\/\S+$/i;

export const validateRegisterForm = ({ username, email, password, confirmPassword }) => {
  const errors = {};
  if (!username.trim()) errors.username = "Enter a username";
  else if (!USERNAME_RE.test(username.trim()))
    errors.username = "Use 3-30 letters, numbers, underscores or dots";

  if (!email.trim()) errors.email = "Enter an email";
  else if (!EMAIL_RE.test(email.trim())) errors.email = "Enter a valid email address";

  if (!password) errors.password = "Enter a password";
  else if (password.length < 6) errors.password = "Use 6 characters or more";
  else if (!/[A-Za-z]/.test(password) || !/\d/.test(password))
    errors.password = "Use a mix of letters and numbers";

  if (!confirmPassword) errors.confirmPassword = "Confirm your password";
  else if (confirmPassword !== password) errors.confirmPassword = "Those passwords didn't match";

  return errors;
};

export const validateLoginForm = ({ email, password }) => {
  const errors = {};
  if (!email.trim()) errors.email = "Enter an email";
  else if (!EMAIL_RE.test(email.trim())) errors.email = "Enter a valid email address";
  if (!password) errors.password = "Enter a password";
  return errors;
};

export const validateChannelForm = ({ channelName, description, channelBanner, channelAvatar }) => {
  const errors = {};
  const name = channelName.trim();
  if (name.length < 3) errors.channelName = "Channel name must be at least 3 characters";
  else if (name.length > 50) errors.channelName = "Channel name must be 50 characters or fewer";
  if (description.length > 1000) errors.description = "Keep the description under 1000 characters";
  if (channelBanner.trim() && !URL_RE.test(channelBanner.trim()))
    errors.channelBanner = "Enter a valid image URL starting with http(s)://";
  if (channelAvatar.trim() && !URL_RE.test(channelAvatar.trim()))
    errors.channelAvatar = "Enter a valid image URL starting with http(s)://";
  return errors;
};

export const validateVideoForm = ({ title, videoUrl, thumbnailUrl, category, description }) => {
  const errors = {};
  if (title.trim().length < 3) errors.title = "Title must be at least 3 characters";
  else if (title.trim().length > 100) errors.title = "Title must be 100 characters or fewer";
  if (!URL_RE.test(videoUrl.trim()))
    errors.videoUrl = "Enter a video link (YouTube or a direct .mp4 URL)";
  if (!URL_RE.test(thumbnailUrl.trim())) errors.thumbnailUrl = "Enter a thumbnail image URL";
  if (!category.trim()) errors.category = "Choose a category";
  if (description.length > 5000) errors.description = "Keep the description under 5000 characters";
  return errors;
};
