import { useGettext } from 'vue3-gettext'

/**
 * Translates the display name of a share role. The viewer role is served as "Can view" but
 * allows to download, so it is shown as "Can view and download".
 */
export const useRoleDisplayName = () => {
  const { $gettext } = useGettext()

  const getRoleDisplayName = (displayName: string) => {
    if (displayName === 'Can view') {
      return $gettext('Can view and download')
    }
    return $gettext(displayName)
  }

  return { getRoleDisplayName }
}
