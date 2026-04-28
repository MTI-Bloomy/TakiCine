import { Component, Input, OnInit } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { MenubarModule } from 'primeng/menubar';

@Component({
  selector: 'app-navbar',
  imports: [MenubarModule],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
})
export class Navbar implements OnInit {
  @Input({ required: true }) title!: string;

  items: MenuItem[] | undefined;

  private toTitleCase(str: string): string {
    return str.replace(
      /\w\S*/g,
      (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase(),
    );
  }

  ngOnInit(): void {
    this.items = [
      {
        label: this.toTitleCase(this.title),
        icon: 'pi pi-home',
        routerLink: '/',
        styleClass: 'navbar-link'
      },
      {
        label: 'Gestion des films',
        icon: 'pi pi-video',
        routerLink: '/movies',
        styleClass: 'navbar-link'
      },
    ];
  }
}
