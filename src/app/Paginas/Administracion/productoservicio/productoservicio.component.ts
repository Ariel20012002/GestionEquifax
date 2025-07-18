import { Component, Injectable, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { CookieService } from 'ngx-cookie-service';
import { catchError, map } from 'rxjs';
import { Alertas } from 'src/app/Control/Alerts';
import { Fechas } from 'src/app/Control/Fechas';
import {
  ResultadoGestorI,
  ResultadoMenuI,
  ResultadoPermisosI,
} from 'src/app/Modelos/login.interface';
import { Producto_ServicioI, ServicioI } from 'src/app/Modelos/response.interface';
import { ApiService } from 'src/app/service/api.service';

@Component({
  selector: 'app-productoservicio',
  templateUrl: './productoservicio.component.html',
  styleUrl: './productoservicio.component.css'
})

@Injectable({
  providedIn: 'root',
})

export class ProductoservicioComponent implements OnInit {

  constructor(
    private api: ApiService,
    private alerta: Alertas,
    public Fechas: Fechas,
    private cookeService: CookieService
  ) {}

  ngOnInit(): void {
    this.ListarElementos(1);
  }

  permisos: ResultadoPermisosI = JSON.parse(localStorage.getItem('usuario')!);
  Usuario: ResultadoGestorI = this.permisos.gestor;
  Menu: ResultadoMenuI[] = this.permisos.menu;
  PaginaActual: ResultadoMenuI = this.Menu.find((elemento) => {
    return elemento.men_url === 'productoservicio';
  }) as ResultadoMenuI; 
  ConstanteFraccion: number = Number(this.Usuario.usr_fraccion_datos);
  RangoDatos: number = Number(this.Usuario.usr_rango_datos);
  LecturaEscritura: number = Number(this.PaginaActual.men_lectura);
  PaginaNombre: string = this.PaginaActual.men_descripcion;
  loading: boolean = false;

  // ****************************************** CONTROLES DE BUSQUEDA *****************************************************************
  ParametrosDeBusqueda: Array<string> = [
    '',
    'Nombre',
    'Nombre Incompleto',
    'Estado',
  ];
  ParametrosEstado: any[] = [
    { name: 'Activo', value: 1 },
    { name: 'Inactivo', value: 0 },
    // { name: 'Eliminados', value: 3 },
  ];

  itemBusqueda = new FormControl('', [Validators.required]);
  txtBusqueda = new FormControl('', [Validators.required]);

  GetBusquedaPor(item: string) {
    this.itemBusqueda.patchValue(item);
    this.txtBusqueda.patchValue('');
    const inputElement = document.getElementById(
      'txtValorBusqueda'
    ) as HTMLInputElement;

    if (item.length > 0 && inputElement != null) {
      inputElement.focus();
    }
  }
  
  ConvertirMayusculas() {
    this.txtBusqueda.patchValue(this.txtBusqueda.value!.toUpperCase());
  }

  // ****************************************** LISTAR ELEMENTOS *****************************************************************
  ListaProductoServicio: any[] = [];
  FraccionDatos: number = 0;
  ContadorDatosGeneral: number = 0;

  ListarElementos(num: number) {
    this.GetBusquedaPor('');
    if (num === 1) {
      this.ListaProductoServicio = [];
      this.FraccionDatos = 0;
    }

    this.ListaProductoServicio = [];
    this.loading = true;
    this.api
      .GetProductoServicioFracionado(this.FraccionDatos, this.RangoDatos)
      .pipe(
        map((tracks) => {
          this.ListaProductoServicio = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaProductoServicio.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaProductoServicio.length;
            this.FraccionarValores(this.ListaProductoServicio, this.ConstanteFraccion);
          }
        }),
        catchError((error) => {
          this.loading = false;
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
    .subscribe();
  }

  FiltrarElemento() {
    const valor: any = this.txtBusqueda.value?.toString();
    let tipo: number;
    if (this.itemBusqueda.value === 'Estado') {
      tipo = 0;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Nombre') {
      tipo = 1;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Nombre Incompleto') {
      tipo = 3;
      this.GetFiltrarElemento(valor, tipo);
    }
  }

  GetFiltrarElemento(valor: string, tipo: number) {
    this.ListaProductoServicio = [];
    this.loading = true;
    this.api
      .GetProductoServicioFracionadoFiltro(valor, tipo)
      .pipe(
        map((tracks) => {
          this.ListaProductoServicio = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaProductoServicio.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaProductoServicio.length;
            this.FraccionarValores(this.ListaProductoServicio, this.ConstanteFraccion);
          }
        }),
        catchError((error) => {
          this.loading = false;
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
    .subscribe();
  }

  // ****************************************** OTROS ELEMENTOS *****************************************************************
  ServicioList: ServicioI[] = [];
  ModoServicio: Number = 0;
  ListarServicio() {
    this.api
      .GetServicioFracionado(0, 0)
      .pipe(
        map((tracks) => {
          this.ServicioList = tracks['data'];
        })
      )
    .subscribe();
  }

  /************************************** AGREGAR ELEMENTO  ******************************************************** */
  TituloFormulario = '';
  ProductoServicioForms = new FormGroup({
    prodserv_id: new FormControl(0, Validators.required),
    serv_id: new FormControl('', Validators.required),
    prodserv_nombre: new FormControl('', Validators.required),
    prodserv_descripcion: new FormControl(''),
    prodserv_fecha_act: new FormControl(this.Fechas.fecha()),
    prodserv_fecha_desact: new FormControl(this.Fechas.fecha()),
    prodserv_fecha_in: new FormControl(this.Fechas.fecha()),
    prodserv_fecha_mod: new FormControl(this.Fechas.fecha()),
    prodserv_esactivo: new FormControl(true),
  });

  ResetProductoServicioForms() {
    this.ProductoServicioForms.reset({
      prodserv_id: 0,
      serv_id: '',
      prodserv_nombre: '',
      prodserv_descripcion: '',
      prodserv_fecha_act: this.Fechas.fecha(),
      prodserv_fecha_desact: this.Fechas.fecha(),
      prodserv_fecha_in: this.Fechas.fecha(),
      prodserv_fecha_mod: this.Fechas.fecha(),
      prodserv_esactivo: true,
    });
  }

  ActDesControles(num: number) {
    if (num === 0) {
      //inactivos
      this.ProductoServicioForms.get('prodserv_id')?.disable();
      this.ProductoServicioForms.get('serv_id')?.disable();
      this.ProductoServicioForms.get('prodserv_nombre')?.disable();
      this.ProductoServicioForms.get('prodserv_descripcion')?.disable();
      this.ProductoServicioForms.get('prodserv_fecha_act')?.disable();
      this.ProductoServicioForms.get('prodserv_fecha_desact')?.disable();
      this.ProductoServicioForms.get('prodserv_fecha_in')?.disable();
      this.ProductoServicioForms.get('prodserv_fecha_mod')?.disable();
      this.ProductoServicioForms.get('prodserv_esactivo')?.disable();
    }
    if (num === 1) {
      //activos
      this.ProductoServicioForms.get('prodserv_id')?.enable();
      this.ProductoServicioForms.get('serv_id')?.enable();
      this.ProductoServicioForms.get('prodserv_nombre')?.enable();
      this.ProductoServicioForms.get('prodserv_descripcion')?.enable();
      this.ProductoServicioForms.get('prodserv_fecha_act')?.enable();
      this.ProductoServicioForms.get('prodserv_fecha_desact')?.enable();
      this.ProductoServicioForms.get('prodserv_fecha_in')?.enable();
      this.ProductoServicioForms.get('prodserv_fecha_mod')?.enable();
      this.ProductoServicioForms.get('prodserv_esactivo')?.enable();
    }
    if (num === 2) {
      //edicion
      this.ProductoServicioForms.get('serv_id')?.enable();
      this.ProductoServicioForms.get('prodserv_nombre')?.enable();
      this.ProductoServicioForms.get('prodserv_descripcion')?.enable();
      this.ProductoServicioForms.get('prodserv_esactivo')?.enable();
    }
  }

  AgregarEditarElemento(num: number) {
    if (num === 1) {
      this.ActDesControles(0);
      this.TituloFormulario = 'Agregar';
      this.ActDesControles(2);
    }
    if (num === 2) {
      this.ActDesControles(0);
      this.TituloFormulario = 'Editar';
      this.ActDesControles(2);
    }
    if (num === 3) {
      this.TituloFormulario = 'Visualizar';
      this.ActDesControles(0);
    }
  }

  CerrarAgregarEditarElemento() {
    this.EncerarComponentes();
  }

  GuardarObjeto(datos: any) {
    datos.serv_id = Number(datos.serv_id);
    datos.prodserv_esactivo = datos.prodserv_esactivo.toString() === 'true' ? '1' : '0';
    if (this.TituloFormulario === 'Editar') {
      this.api
        .PutProductoServicio(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              this.ListarElementos(1);
              this.CerrarAgregarEditarElemento();
              this.EncerarComponentes();
              this.TextoFiltro.patchValue('');
              this.alerta.RegistroActualizado();
            } else {
              this.alerta.ErrorEnLaPeticion(tracks['mensaje']);
              this.ActDesControles(0);
              this.ActDesControles(2);
            }
          }),
          catchError((error) => {
            this.alerta.ErrorEnLaOperacion();
            this.ActDesControles(0);
            this.ActDesControles(2);
            throw new Error(error);
          })
        )
        .subscribe();
    } else {
      this.api
        .PostProductoServicio(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              this.ListarElementos(1);
              this.CerrarAgregarEditarElemento();
              this.EncerarComponentes();
              this.TextoFiltro.patchValue('');
              this.alerta.RegistroAgregado();
            } else {
              this.alerta.ErrorEnLaPeticion(tracks['mensaje']);
              this.ActDesControles(0);
              this.ActDesControles(2);
            }
          }),
          catchError((error) => {
            this.alerta.ErrorEnLaOperacion();
            this.ActDesControles(0);
            this.ActDesControles(2);
            throw new Error(error);
          })
        )
        .subscribe();
    }
  }

  /************************************** EDITAR ELEMENTO  ******************************************************** */
  ActualizaEstado(elemento: Producto_ServicioI) {
    elemento.prodserv_esactivo = (elemento.prodserv_esactivo == '1' ? 0 : 1).toString();
    this.api.PutProductoServicio(elemento).subscribe((x) => this.ListarElementos(1));
  }

  EliminarElemento(elemento: Producto_ServicioI) {
    this.alerta.EliminarRegistro().then((confirmado) => {
      if (confirmado) {
        elemento.prodserv_esactivo = '3';
        this.api.PutProductoServicio(elemento).subscribe((x) => {
          this.ListarElementos(1);
          this.alerta.RegistroEliminado();
        });
      }
    });
  }

  CargarElemento(datos: any, num: number) {
    this.ListarServicio();
    this.ProductoServicioForms.patchValue({
      prodserv_id: datos.prodserv_id,
      serv_id: datos.serv_id,
      prodserv_nombre: datos.prodserv_nombre,
      prodserv_descripcion: datos.prodserv_descripcion,
      prodserv_fecha_act: this.Fechas.fechaFormato(datos.prodserv_fecha_act),
      prodserv_fecha_desact: this.Fechas.fechaFormato(datos.prodserv_fecha_desact),
      prodserv_fecha_in: this.Fechas.fechaFormato(datos.prodserv_fecha_in),
      prodserv_fecha_mod: this.Fechas.fechaFormato(datos.prodserv_fecha_mod),
      prodserv_esactivo: datos.prodserv_esactivo === '1' ? true : false,
    });

    this.AgregarEditarElemento(num);
  }
  
  // ****************************************** ENCERAR COMPONENTES *****************************************************************
  EncerarComponentes() {
    this.ServicioList = [];
    this.ResetProductoServicioForms();
    /************ variables de Contenido ********** */
    this.loading = false;

    this.itemBusqueda.patchValue('');
    this.txtBusqueda.patchValue('');

    this.TituloFormulario = '';
    this.ActDesControles(0);
  }

  // ****************************************** PAGINACION *****************************************************************
  DatosCargaMasiva!: any[];
  DatosTemporales: any[] = [];
  ContadorDatos: number = 0;
  RangoPaginacion: number = 0;
  InicioPaginacion: number = 0;
  FinalPaginacion: number = 0;

  FraccionarValores(datos?: any, rango?: number) {
    if (rango != null && datos != null) {
      this.EncerarVariablesPaginacion();
      this.ContadorDatos = datos.length;
      this.DatosTemporales = datos;
      this.RangoPaginacion = rango;
      this.FinalPaginacion = rango;
      this.DatosCargaMasiva = datos.slice(
        this.InicioPaginacion,
        this.FinalPaginacion
      );
    } else {
      this.DatosCargaMasiva = this.DatosTemporales.slice(
        this.InicioPaginacion,
        this.FinalPaginacion
      );
    }
  }

  BtnNextUser(rango?: number) {
    if (rango != null) {
      this.FraccionDatos = this.FraccionDatos + this.RangoDatos;
      this.ListarElementos(2);
    }
    this.InicioPaginacion = this.InicioPaginacion + this.RangoPaginacion;
    this.FinalPaginacion = this.FinalPaginacion + this.RangoPaginacion;
    this.FraccionarValores();
  }

  BtnPreviousUser(rango?: number) {
    if (rango != null) {
      this.FraccionDatos = this.FraccionDatos - this.RangoDatos;
      this.ListarElementos(2);
    }

    if (this.InicioPaginacion >= this.RangoPaginacion) {
      this.InicioPaginacion = this.InicioPaginacion - this.RangoPaginacion;
      this.FinalPaginacion = this.FinalPaginacion - this.RangoPaginacion;
      this.FraccionarValores();
    }
  }

  EncerarVariablesPaginacion() {
    this.ContadorDatos = 0;
    this.RangoPaginacion = 0;
    this.InicioPaginacion = 0;
    this.FinalPaginacion = 0;
    this.DatosTemporales = [];
  }

  /*********************  FILTRO MODO GENERAL *********************** */
  DatosTemporalesBusqueda: any[] = [];
  FirltroPor: string = '';
  TextoFiltro = new FormControl({ value: '', disabled: true }, [
    Validators.required,
  ]);

  FiltrarPor(filtro: string) {
    this.FirltroPor = filtro;
    this.TextoFiltro.patchValue('');
    const inputElement = document.getElementById(
      'TxtFiltro'
    ) as HTMLInputElement;

    const ThNombre = document.getElementById(
      'ThNombre'
    ) as HTMLInputElement;

    const ThTipo = document.getElementById(
      'ThTipo'
    ) as HTMLInputElement;

    const ThServicio = document.getElementById(
      'ThServicio'
    ) as HTMLInputElement;

    ThNombre.style.color = '';
    ThTipo.style.color = '';
    ThServicio.style.color = '';
    inputElement.disabled = false;
    inputElement.focus();
  }

  FiltrarLista(num: number) {
    const contador = this.TextoFiltro.value!.trim().length!;
    this.EncerarVariablesPaginacion();
    this.TextoFiltro.patchValue(this.TextoFiltro.value!.toUpperCase());
    
    const ThNombre = document.getElementById(
      'ThNombre'
    ) as HTMLInputElement;
    
    const ThTipo = document.getElementById(
      'ThTipo'
    ) as HTMLInputElement;
    
    const ThServicio = document.getElementById(
      'ThServicio'
    ) as HTMLInputElement;

    if (this.FirltroPor === 'Nombre') {
      let nombre = this.TextoFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaProductoServicio.filter((elemento) => {
          return elemento.prodserv_nombre.includes(nombre.toUpperCase());
        });
        this.FraccionarValores(resultado, this.ConstanteFraccion);
      }

      if (contador != 0) {
        ThNombre.style.color = 'red';
      } else {
        ThNombre.style.color = '';
      }
    }

    if (this.FirltroPor === 'Tipo de Servicio') {
      let nombre = this.TextoFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaProductoServicio.filter((elemento) => {
          return elemento.tippserv_nombre.includes(nombre.toUpperCase());
        });
        this.FraccionarValores(resultado, this.ConstanteFraccion);
      }

      if (contador != 0) {
        ThTipo.style.color = 'red';
      } else {
        ThTipo.style.color = '';
      }
    }

    if (this.FirltroPor === 'Servicio') {
      let nombre = this.TextoFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaProductoServicio.filter((elemento) => {
          return elemento.serv_nombre.includes(nombre.toUpperCase());
        });
        this.FraccionarValores(resultado, this.ConstanteFraccion);
      }

      if (contador != 0) {
        ThServicio.style.color = 'red';
      } else {
        ThServicio.style.color = '';
      }
    }
  }  

  VaciarFiltro() {
    const inputElement = document.getElementById(
      'TxtFiltro'
    ) as HTMLInputElement;

    const ThNombre = document.getElementById(
      'ThNombre'
    ) as HTMLInputElement;

    const ThTipo = document.getElementById(
      'ThTipo'
    ) as HTMLInputElement;

    const ThServicio = document.getElementById(
      'ThServicio'
    ) as HTMLInputElement;

    ThNombre.style.color = '';
    ThTipo.style.color = '';
    ThServicio.style.color = '';
    inputElement.disabled = true;
    this.FirltroPor = '';
    this.TextoFiltro.patchValue('');
    this.FraccionarValores(
      this.DatosTemporalesBusqueda,
      this.ConstanteFraccion
    );
  }

}
