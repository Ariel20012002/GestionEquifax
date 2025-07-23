import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import {
  ResultadoGestorI,
  ResultadoMenuI,
  ResultadoPermisosI
} from '../../Modelos/login.interface';
import { ApiService } from '../../service/api.service';
@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css'
})
export class SidebarComponent implements OnInit {

  ImgPerfil: string = '';
  constructor(
    private router: Router,
    private api: ApiService,
    private cookeService: CookieService
  ) { }

  ngOnInit(): void {
    this.ImgPerfil = this.cookeService.get('img').trim();
    this.SubMenus();
  }
  
  permisos: ResultadoPermisosI = JSON.parse(localStorage.getItem('usuario')!);

  Menus: ResultadoMenuI[] = this.permisos.menu;
  Gestor: ResultadoGestorI = this.permisos.gestor;
  GestorNombres = this.Gestor.ges_nombres + ' ' + this.Gestor.ges_apellidos;

  MenuAdminitCount!: number;
  MenuClienteCount!: number;
  MenuGestionarExiste: boolean = false;

  async SubMenus() {
    let MenuAdministracion = this.Menus.filter((elemento: any, index: any) => {
      return (
        elemento.men_url === 'cantones' ||
        elemento.men_url === 'estado' ||
        elemento.men_url === 'estadoseguimiento' ||
        elemento.men_url === 'gestores' ||
        elemento.men_url === 'menus' ||
        elemento.men_url === 'paises' ||
        elemento.men_url === 'planservicio' ||
        elemento.men_url === 'productoservicio' ||
        elemento.men_url === 'parroquias' ||
        elemento.men_url === 'personagestorservicio' ||
        elemento.men_url === 'provincias' ||
        elemento.men_url === 'roles' ||
        elemento.men_url === 'tipocorreo' ||
        elemento.men_url === 'tipodireccion' ||
        elemento.men_url === 'tipolead' ||
        elemento.men_url === 'tiposervicio' ||
        elemento.men_url === 'tipotelefono' ||
        elemento.men_url === 'servicio' ||
        elemento.men_url === 'usuarios'
      );
    }).sort((a: any, b: any) => a.men_url.localeCompare(b.men_url));

    let MenuCliente = this.Menus.filter((elemento: any, index: any) => {
      return (
        elemento.men_url === 'correo' ||
        elemento.men_url === 'direccion' ||
        elemento.men_url === 'gestionllamada' ||
        elemento.men_url === 'persona' ||
        elemento.men_url === 'telefono' ||
        elemento.men_url === 'contrato'
        /*
        ||
        elemento.men_url === 'clientecontrato'
        */
      );
    }).sort((a: any, b: any) => a.men_url.localeCompare(b.men_url));

    this.Menus1 = this.Menus.reduce((acc: any[], elemento: any) => {
      const url = elemento.men_url?.toLowerCase();
      const descripcion = elemento.men_descripcion?.toUpperCase().trim();
  
      if (
        url === 'contrato' ||
        url === 'descargarcertificado' ||
        url === 'cargar' ||
        url === 'configuracion' ||
        url === 'gestionesrealizadas' ||
        url === 'reportes'
      ) {
        acc.push(elemento);
      } else if (descripcion === 'GESTIONAR') {
        acc.push({
          men_descripcion: 'GESTIONAR',
          men_icono: elemento.men_icono || 'fas fa-handshake',
          submenus: [
            {men_icono:'fa-solid fa-bars-progress', men_descripcion: 'POR GESTIONAR', men_url: 'gestionar/gestiones' },
            {men_icono:'fa-solid fa-plus', men_descripcion: 'NUEVA GESTION', men_url: 'gestionar/nuevaGestion' }
          ]
        });
      }

      return acc;
    }, []).sort((a: any, b: any) => a.men_descripcion.localeCompare(b.men_descripcion));

    this.Menus2 = this.Menus.filter((elemento: any, index: any) => {
      return (
        //elemento.men_url === 'contratogenerado' ||
        elemento.men_url === 'gestionesrealizadas' 
      );
    }).sort((a: any, b: any) => a.men_url.localeCompare(b.men_url));
    
    this.Menus3 = this.Menus.reduce((acc: any[], elemento2: any) => {
      const descripcionmenu2 = elemento2.men_descripcion?.toUpperCase().trim();
      const url = elemento2.men_url?.toLowerCase();
      if (descripcionmenu2 === 'CONTRATO') {
        acc.push({
          men_descripcion: 'CONTRATO',
          men_icono: elemento2.men_icono || 'fa-solid fa-file-contract',
          submenus2: [
            { men_icono:'fa-solid fa-file-signature', men_descripcion: 'CONTRATOS GENERADOS', men_url: 'ontrato/contratosgenerados' },
            { men_icono:'fa-solid fa-file-circle-plus', men_descripcion: 'CONTRATO POR GENERAR', men_url: 'contrato/nuevocontrato' }
          ]
        });
      }

      return acc;
    }, []).sort((a: any, b: any) => a.men_descripcion.localeCompare(b.men_descripcion));
    /*
    this.Menus1 = this.Menus.reduce((acc: any[], elemento: any) => {
      const url = elemento.men_url?.toLowerCase();
      const descripcion = elemento.men_descripcion?.toUpperCase().trim();

      
      if (
        url === 'contrato' ||
        url === 'descargarcertificado' ||
        url === 'cargar' ||
        url === 'configuracion' ||
        url === 'gestionesrealizadas' ||
        url === 'reportes'
      ) {
        acc.push(elemento);
      } else if (descripcion === 'GESTIONAR') {
        acc.push({
          men_descripcion: 'GESTIONAR',
          men_icono: elemento.men_icono || 'fas fa-handshake',
          submenus: [
            { men_descripcion: 'POR GESTIONAR', men_url: 'gestionar/gestiones' },
            { men_descripcion: 'NUEVA GESTION', men_url: 'gestionar/nuevaGestion' }
          ]
        });
      }

      return acc;
    }, []).sort((a: any, b: any) => a.men_descripcion.localeCompare(b.men_descripcion));

    console.log('Menus1 final:', this.Menus1);
    */



    // this.Menus1.unshift({
    //   men_descripcion: 'GESTIONAR',
    //   men_icono: 'fas fa-handshake',
    //   submenus: [
    //     { men_descripcion: 'Registrar gestión', men_url: 'gestionar/registrar' },
    //     { men_descripcion: 'Historial', men_url: 'gestionar/historial' }
    //   ]
    // });


    /*
    this.MenuGestion = this.Menus.filter((elemento: any, index: any) => {
      return (
        elemento.men_url === 'gestionesasignadas' ||
        elemento.men_url === 'nuevagestion'
      );
    }).sort((a: any, b: any) => a.men_url.localeCompare(b.men_url));
    */
    /*
    let MenuGestionar = this.Menus.filter((elemento: any, index: any) => {
      return (
        elemento.men_url === 'gestionesasignadas'
      );
    }).sort((a: any, b: any) => a.men_url.localeCompare(b.men_url));
    */

    this.MenuAdminitCount = MenuAdministracion.length;
    this.MenuClienteCount = MenuCliente.length;
    //this.MenuGestionarExiste = MenuGestionar.length > 0 ? true : false;
  }
  getIdFromDescripcion(texto: string): string {
    return 'sub' + texto.replace(/\s+/g, '');
  }

  getIdFromDescripcionMenu2(texto: string): string {
    return 'sub2' + texto.replace(/\s+/g, '');
  }

  Menus1: any [] = [];
  Menus2: any[] = [];
  Menus3: any[] = [];
  Menus4: any[] = [];
  MenuGestion: any[] = [];
}
