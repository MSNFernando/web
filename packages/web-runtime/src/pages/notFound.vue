<template>
  <main class="page-not-found h-full">
    <no-content-message img-src="images/illustrations/404.svg" class="h-full">
      <template #message>
        <h1 class="m-0 text-xl font-normal">
          <span class="sr-only" v-text="$gettext('Page not found')" />
          <span aria-hidden="true" v-text="$gettext('404')" />
        </h1>
      </template>
      <template #callToAction>
        <span v-text="$gettext('The page you are looking for does not exist')" />
      </template>
    </no-content-message>
  </main>
</template>
<script setup lang="ts">
import { NoContentMessage } from '@opencloud-eu/web-pkg'
</script>
