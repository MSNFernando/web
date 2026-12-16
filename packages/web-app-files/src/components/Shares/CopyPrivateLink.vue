<template>
  <div class="flex flex-col">
    <oc-button
      v-oc-tooltip="tooltip"
      gap-size="none"
      appearance="raw"
      no-hover
      @click="copyLinkToClipboard"
    >
      <oc-icon
        size-class="size-4"
        :name="copied ? 'checkbox-circle' : 'file-copy'"
        fill-type="line"
      />
      <span class="ml-1" v-text="$gettext('Internal link')" />
    </oc-button>
    <p
      class="text-sm text-role-on-surface-variant m-0"
      v-text="$gettext('Opens the file for people who already have access.')"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Resource } from '@opencloud-eu/web-client'
import { useGettext } from 'vue3-gettext'
import { useClipboard } from '@vueuse/core'
import { useMessages } from '@opencloud-eu/web-pkg'

const { resource } = defineProps<{ resource: Resource }>()
const { $gettext } = useGettext()
const { showMessage } = useMessages()
const { copy, copied } = useClipboard({ legacy: true, copiedDuring: 550 })

const copyLinkToClipboard = () => {
  copy(resource.privateLink)
  showMessage({
    title: $gettext('Internal link copied'),
    desc: $gettext('The internal link has been copied to your clipboard.')
  })
}

const tooltip = computed(() => {
  return $gettext(
    'Copy the link to point your team to this item. Works only for people with existing access.'
  )
})
</script>
