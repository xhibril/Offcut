export default function SearchFiles(files, query, tags) {
  if (!query && tags.length === 0) return files;

  /// remove anything thats not a letter
  query = query.replace(/[^a-zA-Z0-9\s]/g, "");

  const filteredFiles = files.filter((file) => {
    if (!tags || tags.length === 0) {
      return true;
    }

    return (
      tags.every((tag) => file?.tags?.includes(tag)) // check that every tag exists in file
    );
  });

  return !query ? filteredFiles : finalizedFiles(filteredFiles, query);
}



function finalizedFiles(files, query) {

  const searchResults = files.map((file) => {
    const isIncluded = file?.name.toLowerCase().includes(query.toLowerCase());
    return {file, isIncluded}
  })


return searchResults
  .filter((item) => item.isIncluded === true)
  .map((item) => item.file);
}
