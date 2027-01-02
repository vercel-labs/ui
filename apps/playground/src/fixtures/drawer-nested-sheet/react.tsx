import {
  Drawer,
  DrawerBackdrop,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from "@ui-sdk/react/drawer"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@ui-sdk/react/menu"
import * as React from "react"
import { createRoot } from "react-dom/client"

function Fixture() {
  return (
    <div className="fixture">
      <Drawer>
        <DrawerTrigger>Open drawer</DrawerTrigger>
        <DrawerBackdrop />
        <DrawerContent>
          <DrawerTitle>Actions</DrawerTitle>
          <div style={{ height: 300 }}>
            <Menu presentation="sheet">
              <MenuTrigger>Options</MenuTrigger>
              <MenuContent>
                <MenuItem>Rename</MenuItem>
                <MenuItem>Duplicate</MenuItem>
              </MenuContent>
            </Menu>
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  )
}

function mount(root: HTMLElement) {
  createRoot(root).render(
    <React.StrictMode>
      <Fixture />
    </React.StrictMode>
  )
}

export { mount }
