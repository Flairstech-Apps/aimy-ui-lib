// The published package depends on the tokens package, but the build reads the tokens from ../tokens, so a local or
// CI install leaves it out: its new version is not on the registry until this same change deploys.
module.exports = {
  hooks: {
    readPackage(pkg) {
      if (pkg.name === "@flairstech-aimy/ui") delete pkg.dependencies["@flairstech-aimy/tokens"]
      return pkg
    },
  },
}
