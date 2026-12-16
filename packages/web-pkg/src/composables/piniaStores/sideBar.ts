import { defineStore } from 'pinia'
import { computed, nextTick, ref, unref } from 'vue'
import { useLocalStorage } from '../localStorage'
import { useEmbedMode } from '../embedMode'
import { useIsMobile } from '@opencloud-eu/design-system/composables'

export const useSideBar = defineStore('sideBar', () => {
  const { isEnabled: isEmbedModeEnabled } = useEmbedMode()
  const isSideBarOpenLocalStorage = useLocalStorage(`oc_sideBarOpen`, false)
  const { isMobile } = useIsMobile()

  const isSideBarOpenIsolated = ref(false)
  const sideBarActivePanel = ref<string | null>(null)

  const isSideBarOpen = computed({
    get() {
      if (unref(isEmbedModeEnabled)) {
        return unref(isSideBarOpenIsolated)
      }

      return unref(isSideBarOpenLocalStorage)
    },

    set(value) {
      if (unref(isEmbedModeEnabled)) {
        isSideBarOpenIsolated.value = value
        return
      }

      isSideBarOpenLocalStorage.value = value
    }
  })

  // the element that had focus when the sidebar was opened, focus returns there on close
  let opener: HTMLElement | null = null
  const rememberOpener = () => {
    const active = document.activeElement
    if (
      active instanceof HTMLElement &&
      active !== document.body &&
      !active.closest('#app-sidebar')
    ) {
      opener = active
    }
  }
  const restoreOpenerFocus = async () => {
    const target = opener
    opener = null
    const appSideBar = document.getElementById('app-sidebar')
    const focusIsLost = !document.activeElement || document.activeElement === document.body
    const focusInSidebar = !!appSideBar?.contains(document.activeElement)
    await nextTick()
    if (target?.isConnected && (focusIsLost || focusInSidebar)) {
      target.focus()
    }
  }

  const focusSidebar = async () => {
    await nextTick()
    const appSideBar = document.getElementById('app-sidebar')
    if (!appSideBar) {
      return
    }
    appSideBar.focus()
  }

  const toggleSideBar = () => {
    isSideBarOpen.value = !unref(isSideBarOpen)
    if (unref(isSideBarOpen)) {
      rememberOpener()
      focusSidebar()
    } else {
      restoreOpenerFocus()
    }
  }
  const closeSideBar = () => {
    const wasOpen = unref(isSideBarOpen)
    // read before the sidebar unmounts, the sidebar may hold the focus
    const focusInSidebar = !!document
      .getElementById('app-sidebar')
      ?.contains(document.activeElement)
    isSideBarOpen.value = false
    sideBarActivePanel.value = null
    if (wasOpen && focusInSidebar) {
      restoreOpenerFocus()
    }
  }
  const openSideBar = () => {
    rememberOpener()
    isSideBarOpen.value = true
    sideBarActivePanel.value = null
    focusSidebar()
  }
  const openSideBarPanel = (panelName: string) => {
    rememberOpener()
    isSideBarOpen.value = true
    sideBarActivePanel.value = panelName
    focusSidebar()
  }
  const setActiveSideBarPanel = (panelName: string) => {
    sideBarActivePanel.value = panelName
  }

  const onInitialLoad = () => {
    if (unref(isMobile)) {
      // close sidebar on mobile devices on initial load because it's a bottom drawer
      isSideBarOpen.value = false
    }
  }

  return {
    isSideBarOpen,
    sideBarActivePanel,
    focusSidebar,
    onInitialLoad,
    toggleSideBar,
    closeSideBar,
    openSideBar,
    openSideBarPanel,
    setActiveSideBarPanel
  }
})

export type SideBarStore = ReturnType<typeof useSideBar>
